import React from 'react';
import { Unzip, UnzipInflate } from 'fflate';
import * as tus from 'tus-js-client';
import { supabase } from '../lib/supabase';
import { optimizePhoto, sha256File, formatBytes } from '../lib/media-optimizer';
import { Archive, LoaderCircle, UploadCloud, CheckCircle2, AlertTriangle } from 'lucide-react';

const BUCKET='tribunal-gallery', ZIP_LIMIT=2.5*1024**3, MEDIA_LIMIT=250*1024**2, BATCH=150;
const MIME={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',heic:'image/heic',heif:'image/heif',mp4:'video/mp4',mov:'video/quicktime',webm:'video/webm','3gp':'video/3gpp','3g2':'video/3gpp2',mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',ogg:'audio/ogg',opus:'audio/ogg',wav:'audio/wav',amr:'audio/amr','3ga':'audio/3gpp'};
const clean=s=>(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/[^a-z0-9]+/g,' ').trim();
const base=s=>(s||'').split('/').pop()||s;
const ext=s=>base(s).split('.').pop()?.toLowerCase()||'';
const bytesOf=chunks=>{const out=new Uint8Array(chunks.reduce((n,c)=>n+c.length,0));let p=0;for(const c of chunks){out.set(c,p);p+=c.length;}return out;};
const blobOf=(chunks,type)=>new Blob(chunks,{type});
const groupName=path=>{const parts=path.split('/').filter(Boolean);return parts.length>1?parts[parts.length-2]:base(path).replace(/^WhatsApp Chat - /i,'').replace(/_chat\.txt$/i,'').replace(/\.txt$/i,'');};
const digestText=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
function parseChat(text){
 const patterns=[/(?:^|\r?\n)[\u200e\u200f\u202a-\u202e]*\[(\d{2}\/\d{2}\/\d{4}),\s*(\d{2}:\d{2}(?::\d{2})?)\]\s*([^:\r\n]+):\s*/g,/(?:^|\r?\n)[\u200e\u200f\u202a-\u202e]*(\d{2}\/\d{2}\/\d{4}),\s*(\d{2}:\d{2}(?::\d{2})?)\s*-\s*([^:\r\n]+):\s*/g];
 let hits=[];for(const re of patterns){hits=[...text.matchAll(re)];if(hits.length)break;}
 return hits.map((m,i)=>{const [d,mo,y]=m[1].split('/').map(Number),[h,mi,se='00']=m[2].split(':').map(Number);return {sender:m[3].trim(),body:text.slice(m.index+m[0].length,hits[i+1]?.index??text.length).replace(/\r?\n$/,'').trim(),sent_at:new Date(y,mo-1,d,h,mi,se).toISOString()};}).filter(m=>m.sender&&m.body);
}
function typeOf(name,body=''){
 const e=ext(name);if(/STICKER|figurinha/i.test(name)||/figurinha omitida/i.test(body))return 'sticker';
 if(['jpg','jpeg','png','webp','gif','heic','heif','bmp'].includes(e))return 'image';
 if(['mp4','mov','webm','3gp','3g2','mkv','avi','m4v'].includes(e))return 'video';
 if(['mp3','m4a','aac','ogg','opus','wav','amr','3ga'].includes(e))return 'audio';return null;
}
function attachment(body){return body.match(/<attached:\s*([^>]+)>/i)?.[1]?.trim()||body.match(/([^\s"'<>]+\.(?:jpe?g|png|webp|gif|heic|heif|mp4|mov|3gp|mp3|m4a|aac|ogg|opus|wav|amr|3ga))/i)?.[1]||null;}
async function walkZip(file,visit,include=()=>true){
 if(!file.stream)throw new Error('Seu navegador não oferece leitura em fluxo. Atualize o Safari ou use Chrome.');
 let pending=Promise.resolve(),failed=null;
 const unzip=new Unzip(entry=>{if(entry.name.endsWith('/'))return;const parts=[];let size=0;const collect=include(entry.name);entry.ondata=(err,data,final)=>{if(err){failed=err;return;}if(data?.length){if(collect)parts.push(data);size+=data.length;}if(final&&collect)pending=pending.then(()=>visit(entry.name,parts,size)).catch(e=>{failed=e;});};entry.start();});
 unzip.register(UnzipInflate);
 const reader=file.stream().getReader();
 while(true){const {value,done}=await reader.read();if(done)break;unzip.push(value,false);if(failed)throw failed;}
 unzip.push(new Uint8Array(0),true);await pending;if(failed)throw failed;
}
function tusUpload(blob,path,type,token,onProgress){
 const project=new URL(import.meta.env.VITE_SUPABASE_URL).hostname.split('.')[0];
 return new Promise((resolve,reject)=>{const up=new tus.Upload(blob,{endpoint:`https://${project}.storage.supabase.co/storage/v1/upload/resumable`,retryDelays:[0,3000,5000,10000,20000],headers:{authorization:`Bearer ${token}`,'x-upsert':'false'},uploadDataDuringCreation:true,removeFingerprintOnSuccess:true,chunkSize:6*1024*1024,metadata:{bucketName:BUCKET,objectName:path,contentType:type,cacheControl:'3600'},onError:reject,onProgress:(a,b)=>onProgress(b?a/b:0),onSuccess:resolve});up.findPreviousUploads().then(p=>{if(p.length)up.resumeFromPreviousUpload(p[0]);up.start();}).catch(reject);});
}
export default function ArchiveImporter({onImported}){
 const [files,setFiles]=React.useState([]),[preview,setPreview]=React.useState(null),[busy,setBusy]=React.useState(false),[progress,setProgress]=React.useState({percent:0,label:''}),[error,setError]=React.useState(''),[result,setResult]=React.useState(null);
 async function inspect(selection){
  const selected=Array.from(selection||[]);setFiles(selected);setPreview(null);setError('');setResult(null);if(!selected.length)return;
  try{const archives=[];for(let index=0;index<selected.length;index++){const zip=selected[index];if(zip.size>ZIP_LIMIT)throw new Error(`${zip.name}: ultrapassa 2,5 GB.`);const chats=[];setProgress({percent:Math.round(index/selected.length*100),label:`Analisando ${zip.name} (${index+1}/${selected.length})…`});await walkZip(zip,(path,chunks)=>{const messages=parseChat(new TextDecoder().decode(bytesOf(chunks)));if(messages.length)chats.push({path,name:groupName(path),messages});},path=>/\.txt$/i.test(path));if(!chats.length)throw new Error(`Não encontrei conversa válida em ${zip.name}.`);if(chats.length>1&&chats.some(c=>!c.path.includes('/')))throw new Error(`${zip.name}: com vários grupos, cada conversa precisa estar dentro de uma pasta com o nome do grupo.`);archives.push({file:zip,groups:chats.map(c=>({name:c.name,count:c.messages.length,people:new Set(c.messages.map(m=>m.sender)).size})),messages:chats.reduce((n,c)=>n+c.messages.length,0)});}
   const allGroups=archives.flatMap(a=>a.groups);setPreview({archives,groups:allGroups,messages:archives.reduce((n,a)=>n+a.messages,0)});
  }catch(e){setFiles([]);setError(e.message||'Falha ao analisar ZIP.');}
 }
 async function run(){
  if(!files.length||!preview||busy)return;setBusy(true);setError('');setResult(null);
  const report={groups:0,messages:0,media:0,duplicates:0,unmatched:0,failed:[]};
  try{
   for(let archiveIndex=0;archiveIndex<files.length;archiveIndex++){const file=files[archiveIndex];try{
   const chats=[];setProgress({percent:Math.round(archiveIndex/files.length*100),label:`Lendo ${file.name} (${archiveIndex+1}/${files.length})…`});
   await walkZip(file,(path,chunks)=>{const messages=parseChat(new TextDecoder().decode(bytesOf(chunks)));if(messages.length)chats.push({path,name:groupName(path),messages});},path=>/\.txt$/i.test(path));
   const {data:auth,error:authErr}=await supabase.auth.getSession();if(authErr||!auth.session?.access_token)throw new Error('Sessão expirada. Entre novamente.');
   const [{data:members,error:me},{data:aliases,error:ae},{data:groups,error:ge}]=await Promise.all([supabase.from('members').select('id,display_name'),supabase.from('member_aliases').select('member_id,alias'),supabase.from('chat_groups').select('id,name')]);
   if(me)throw me;if(ae)throw ae;if(ge)throw ge;
   const memberMap=new Map((members||[]).map(m=>[clean(m.display_name),m.id]));(aliases||[]).forEach(a=>memberMap.set(clean(a.alias),a.member_id));
   const groupMap=new Map((groups||[]).map(g=>[clean(g.name),g]));
   for(const chat of chats){
    const key=clean(chat.name);let group=groupMap.get(key);
    if(!group){const {data,error:e}=await supabase.from('chat_groups').insert({name:chat.name}).select('id,name').single();if(e)throw new Error(`Grupo "${chat.name}": ${e.message}`);group=data;groupMap.set(key,group);}
    chat.group=group;
    const senders=[...new Set(chat.messages.map(m=>m.sender))].filter(n=>clean(n)!==key&&!memberMap.has(clean(n)));
    for(let i=0;i<senders.length;i+=100){const batch=await Promise.all(senders.slice(i,i+100).map(async n=>({display_name:n,slug:`${clean(n).replace(/\s+/g,'-')}-${(await digestText(n)).slice(0,8)}`,is_active:true})));const {data,error:e}=await supabase.from('members').upsert(batch,{onConflict:'slug'}).select('id,display_name');if(e)throw e;(data||[]).forEach(m=>memberMap.set(clean(m.display_name),m.id));}
    const rows=await Promise.all(chat.messages.map(async(m,i)=>({group_id:group.id,member_id:clean(m.sender)===key?null:memberMap.get(clean(m.sender))||null,source_message_key:await digestText(`${group.id}| ${i}|${m.sent_at}|${m.sender}|${m.body}`),sender_name_original:m.sender,body:m.body,message_type:clean(m.sender)===key?'system':/figurinha omitida/i.test(m.body)?'sticker':/imagem ocultada/i.test(m.body)?'image':/vídeo omitido/i.test(m.body)?'video':/áudio ocultado|áudio omitido|mensagem de voz/i.test(m.body)?'audio':'text',sent_at:m.sent_at,metadata:{imported_from:file.name,source_chat:chat.path}})));
    const counts=new Map();chat.messages.forEach(m=>{const id=memberMap.get(clean(m.sender));if(id)counts.set(id,(counts.get(id)||0)+1);});
    for(let i=0;i<rows.length;i+=BATCH){const {error:e}=await supabase.from('messages').upsert(rows.slice(i,i+BATCH),{onConflict:'group_id,source_message_key',ignoreDuplicates:true});if(e)throw e;report.messages+=Math.min(BATCH,rows.length-i);setProgress({percent:Math.min(45,Math.round(report.messages/preview.messages*45)),label:`Mensagens: ${report.messages}/${preview.messages}`});}
    const links=[...counts].map(([member_id,message_count])=>({group_id:group.id,member_id,message_count}));for(let i=0;i<links.length;i+=BATCH){const {error:e}=await supabase.from('group_members').upsert(links.slice(i,i+BATCH),{onConflict:'group_id,member_id'});if(e)throw e;}
    await supabase.from('chat_groups').update({imported_at:new Date().toISOString(),source_file_name:file.name}).eq('id',group.id);report.groups++;
   }
   const attachmentMap=new Map();chats.forEach(c=>c.messages.forEach(m=>{const f=attachment(m.body);if(f)attachmentMap.set(`${c.path.split('/').slice(0,-1).join('/')}|${clean(base(f))}`,{chat:c,message:m});}));
   const {data:session}=await supabase.auth.getSession(),token=session.session.access_token,userId=session.session.user.id;
   await walkZip(file,async(path,chunks,size)=>{
    if(/\.txt$/i.test(path))return;const kind=typeOf(path);if(!kind)return;if(size>MEDIA_LIMIT){report.failed.push(`${path}: maior que 250 MB`);return;}
    const parent=path.split('/').slice(0,-1).join('/'),match=attachmentMap.get(`${parent}|${clean(base(path))}`)||null;
    const fileMatches=[...attachmentMap.entries()].filter(([key])=>key.endsWith('|'+clean(base(path))));
    const resolved=match||(fileMatches.length===1?fileMatches[0][1]:null);
    const group=resolved?.chat.group||(chats.length===1?chats[0].group:null),sender=resolved?.message.sender||null,senderId=sender?memberMap.get(clean(sender))||null:null;
    if(!group)report.unmatched++;
    const mime=MIME[ext(path)]||'application/octet-stream',original=blobOf(chunks,mime),hash=await sha256File(original);
    const {data:dupe,error:de}=await supabase.from('gallery_assets').select('id').eq('content_sha256',hash).limit(1);if(de)throw de;if(dupe?.length){report.duplicates++;return;}
    let optimized={main:original,thumbnail:null,contentType:mime,extension:ext(path),width:null,height:null};
    if(kind==='image'&&ext(path)!=='gif'){try{optimized=await optimizePhoto(new File([original],base(path),{type:mime}));}catch{}}
    const id=crypto.randomUUID(),storagePath=`gallery/${id}.${optimized.extension||ext(path)}`;let thumbPath=null;
    try{
     await tusUpload(optimized.main,storagePath,optimized.contentType||mime,token,f=>setProgress({percent:Math.min(99,45+Math.round(f*50)),label:`Enviando ${base(path)}`}));
     if(optimized.thumbnail){thumbPath=`thumbnails/${id}.webp`;const {error:e}=await supabase.storage.from(BUCKET).upload(thumbPath,optimized.thumbnail,{contentType:'image/webp',upsert:false});if(e)throw e;}
     const {error:e}=await supabase.from('gallery_assets').insert({id,uploaded_by:userId,sender_member_id:senderId,group_id:group?.id||null,storage_path:storagePath,thumbnail_path:thumbPath,original_filename:base(path),media_kind:kind,mime_type:optimized.contentType||mime,file_size_bytes:optimized.main.size,width:optimized.width,height:optimized.height,status:'approved',approved_at:new Date().toISOString(),approved_by:userId,content_sha256:hash,metadata:{source:'whatsapp_multi_group_zip',archive_name:file.name,archive_entry:path,original_bytes:size,sender_name:sender,group_name:group?.name||null,collection:kind==='sticker'?'stickers':'evidence',attribution:senderId?'attachment_filename':'unmatched'}});
     if(e)throw e;report.media++;
    }catch(e){await supabase.storage.from(BUCKET).remove([storagePath,...(thumbPath?[thumbPath]:[])]);report.failed.push(`${path}: ${e.message||'erro de upload'}`);}
   },path=>!/\.txt$/i.test(path)&&!!typeOf(path));
   }catch(archiveError){report.failed.push(`${file.name}: ${archiveError.message||'falha ao importar ZIP'}`);}
   }
   setResult(report);if(report.messages||report.media)onImported?.();setProgress({percent:100,label:'Fila de importação concluída'});
  }catch(e){setError(e.message||'Erro durante importação.');}
  finally{setBusy(false);}
 }
 return <section className="gallery-batch-import">
  <div className="gallery-upload-head"><Archive size={22}/><div><strong>Importação geral — WhatsApp</strong><small>Vários grupos em um ZIP · leitura em fluxo · publicação automática</small></div></div>
  <p>Selecione um ou vários ZIPs de uma vez. A fila importa um arquivo por vez, em sequência. Cada ZIP pode ter até 2,5 GB e cada mídia até 250 MB. O arquivo inteiro não é carregado de uma vez na memória do iPhone.</p>
  <input type="file" accept=".zip,application/zip" multiple disabled={busy} onChange={e=>inspect(e.target.files)}/>
  {progress.label&&!preview&&<div className="gallery-batch-progress"><div><strong>Analisando</strong><span>{progress.label}</span></div></div>}
  {files.length>0&&<div className="gallery-batch-file">{files.map(f=><small key={`${f.name}-${f.size}-${f.lastModified}`}>{f.name} · {formatBytes(f.size)}</small>)}</div>}
  {preview&&<div className="gallery-batch-result"><strong><CheckCircle2 size={17}/> Pacote analisado</strong><span>{files.length} ZIPs na fila · {preview.groups.length} grupos · {preview.messages.toLocaleString('pt-BR')} mensagens</span>{preview.groups.map(g=><small key={g.name}>{g.name}: {g.count.toLocaleString('pt-BR')} mensagens · {g.people} remetentes</small>)}</div>}
  <button className="import-submit" type="button" disabled={!preview||busy} onClick={run}>{busy?<LoaderCircle className="spin" size={15}/>:<UploadCloud size={15}/>} {busy?'IMPORTANDO…':'IMPORTAR TODOS OS GRUPOS'}</button>
  {busy&&<div className="gallery-batch-progress"><div><strong>{progress.percent}%</strong><span>{progress.label}</span></div><progress max="100" value={progress.percent}/></div>}
  {error&&<p className="import-error"><AlertTriangle size={16}/>{error}</p>}
  {result&&<div className="gallery-batch-result"><strong><CheckCircle2 size={17}/> Concluído</strong><span>{result.groups} grupos · {result.messages.toLocaleString('pt-BR')} mensagens · {result.media} mídias publicadas</span><span>{result.duplicates} duplicados ignorados · {result.unmatched} sem grupo identificado</span>{result.failed.length>0&&<details><summary>{result.failed.length} arquivos com falha</summary>{result.failed.map(x=><small key={x}>{x}</small>)}</details>}</div>}
 </section>;
}
