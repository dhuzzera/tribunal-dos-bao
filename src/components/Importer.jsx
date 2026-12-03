import React from 'react';
import { Unzip, UnzipInflate, strFromU8 } from 'fflate';
import * as tus from 'tus-js-client';
import { Upload, FileArchive, CheckCircle2, AlertTriangle, LoaderCircle, X, Images, Film, FileAudio, FileText } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { optimizePhoto, sha256File, formatBytes } from '../lib/media-optimizer';

const BATCH = 200;
const MAX_ARCHIVE = 2.5 * 1024 * 1024 * 1024;
const MAX_CHAT_TEXT = 200 * 1024 * 1024;
const MAX_MEDIA = 250 * 1024 * 1024;
const BUCKET = 'tribunal-gallery';
const clean = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'participante';
const sha = async (value) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const extensionOf = (name) => name.split('.').pop()?.toLowerCase() || '';
const MIME = {
  jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', webp:'image/webp', gif:'image/gif', heic:'image/heic', heif:'image/heif',
  mp4:'video/mp4', m4v:'video/mp4', mov:'video/quicktime', webm:'video/webm', '3gp':'video/3gpp', avi:'video/x-msvideo', mkv:'video/x-matroska',
  opus:'audio/ogg', ogg:'audio/ogg', mp3:'audio/mpeg', m4a:'audio/mp4', aac:'audio/aac', wav:'audio/wav', amr:'audio/amr',
  pdf:'application/pdf', doc:'application/msword', docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls:'application/vnd.ms-excel', xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', txt:'text/plain',
};
const IMAGE_EXT = new Set(['jpg','jpeg','png','webp','gif','heic','heif','avif','bmp','tif','tiff']);
const VIDEO_EXT = new Set(['mp4','m4v','mov','webm','3gp','avi','mkv','mpg','mpeg','ogv','wmv','mts','m2ts']);
const AUDIO_EXT = new Set(['opus','ogg','mp3','m4a','aac','wav','amr','3ga']);
function mediaKind(name) {
  const ext = extensionOf(name);
  if (IMAGE_EXT.has(ext)) return 'image';
  if (VIDEO_EXT.has(ext)) return 'video';
  if (AUDIO_EXT.has(ext)) return 'audio';
  if (['pdf','doc','docx','xls','xlsx','ppt','pptx','txt','zip'].includes(ext)) return 'document';
  return null;
}
function groupNameFromZip(fileName, internalName = '') {
  const base = fileName.replace(/\.zip$/i, '').replace(/^WhatsApp Chat\s*-\s*/i, '').trim();
  if (base && !/^chat$/i.test(base)) return base;
  return internalName.split('/').pop().replace(/(?:_chat)?\.txt$/i, '').replace(/^WhatsApp Chat\s*-\s*/i, '').trim() || 'Grupo importado';
}
async function readChatFromZip(file) {
  if (!file.stream) throw new Error('Este navegador não oferece leitura em fluxo. Atualize o Safari ou use outro navegador.');
  return new Promise(async (resolve, reject) => {
    let chatName = '', chunks = [], size = 0, found = false, settled = false;
    const finish = (error, value) => { if (settled) return; settled = true; error ? reject(error) : resolve(value); };
    const unzip = new Unzip((entry) => {
      const name = entry.name || '';
      if (!/(?:^|\/)[^/]+\.txt$/i.test(name) || name.split('/').pop().startsWith('._') || found) { entry.terminate(); return; }
      found = true; chatName = name;
      entry.ondata = (error, data, final) => {
        if (error) { finish(error); return; }
        if (data?.length) { size += data.length; if (size > MAX_CHAT_TEXT) { entry.terminate(); finish(new Error('O TXT da conversa ultrapassou 200 MB.')); return; } chunks.push(data); }
        if (final) {
          const merged = new Uint8Array(size); let offset = 0;
          for (const chunk of chunks) { merged.set(chunk, offset); offset += chunk.length; }
          chunks = []; finish(null, { text: strFromU8(merged), chatName });
        }
      };
      entry.start();
    });
    unzip.register(UnzipInflate);
    try {
      const reader = file.stream().getReader();
      while (true) { const part = await reader.read(); if (part.done) break; unzip.push(part.value, false); }
      unzip.push(new Uint8Array(0), true);
      if (!found) finish(new Error('Não encontrei um arquivo TXT de conversa dentro deste ZIP.'));
    } catch (error) { finish(error); }
  });
}
function parseChat(text) {
  const marker = /(?:^|\r?\n)[\u200e\u200f\u202a-\u202e]*\[(\d{2}\/\d{2}\/\d{4}), (\d{2}:\d{2}:\d{2})\] ([^:\r\n]+): /g;
  const matches = [...text.matchAll(marker)];
  return matches.map((match, index) => {
    const start = match.index + match[0].lastIndexOf('] ') + 2;
    const rawBody = text.slice(start, matches[index + 1]?.index ?? text.length).replace(/\r?\n$/, '');
    const [day, month, year] = match[1].split('/').map(Number);
    const [hour, minute, second] = match[2].split(':').map(Number);
    const sent_at = year + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0') + 'T' + String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0') + ':' + String(second).padStart(2, '0') + '-03:00';
    return { sender: match[3].replace(/[\u200e\u200f\u202a-\u202e]/g, '').trim(), body: rawBody.replace(/^[\u200e\u200f\u202a-\u202e]+/, '').trimEnd(), sent_at };
  }).filter((m) => m.sender && m.body);
}
function classify(body, isSystem) {
  if (isSystem) return 'system';
  if (/imagem (?:ocultada|omitida)/i.test(body)) return 'image';
  if (/vídeo (?:omitido|ocultado)/i.test(body)) return 'video';
  if (/áudio (?:ocultado|omitido)|mensagem de voz/i.test(body)) return 'audio';
  if (/documento (?:ocultado|omitido)/i.test(body)) return 'document';
  if (/figurinha (?:omitida|ocultada)/i.test(body)) return 'sticker';
  return 'text';
}
async function getOrCreateGroup(name) {
  const { data: groups, error } = await supabase.from('chat_groups').select('id,name');
  if (error) throw error;
  const normalized = clean(name);
  const existing = (groups || []).find((group) => clean(group.name) === normalized);
  if (existing) return existing;
  const { data, error: insertError } = await supabase.from('chat_groups').insert({ name, description: 'Grupo identificado automaticamente durante a importação do WhatsApp.' }).select('id,name').single();
  if (!insertError) return data;
  const { data: retry, error: retryError } = await supabase.from('chat_groups').select('id,name');
  if (retryError) throw retryError;
  const match = (retry || []).find((group) => clean(group.name) === normalized);
  if (match) return match;
  throw insertError;
}
function uploadResumable(blob, path, contentType, token, onProgress) {
  const projectId = new URL(import.meta.env.VITE_SUPABASE_URL).hostname.split('.')[0];
  return new Promise((resolve, reject) => {
    const upload = new tus.Upload(blob, {
      endpoint: `https://${projectId}.storage.supabase.co/storage/v1/upload/resumable`,
      retryDelays: [0, 3000, 5000, 10000, 20000], headers: { authorization: `Bearer ${token}`, 'x-upsert': 'false' },
      uploadDataDuringCreation: true, removeFingerprintOnSuccess: true, chunkSize: 6 * 1024 * 1024,
      metadata: { bucketName: BUCKET, objectName: path, contentType, cacheControl: '3600' },
      onError: reject, onProgress: (sent, total) => onProgress(total ? sent / total : 0), onSuccess: resolve,
    });
    upload.findPreviousUploads().then((previous) => { if (previous.length) upload.resumeFromPreviousUpload(previous[0]); upload.start(); }).catch(reject);
  });
}
async function extractMedia(file, onMedia, onProgress) {
  if (!file.stream) throw new Error('Este navegador não oferece leitura em fluxo para extrair mídias.');
  let mediaCount = 0, ignoredCount = 0;
  const completedTasks = [];
  const unzip = new Unzip((entry) => {
    const name = entry.name || '';
    const base = name.split('/').pop();
    const kind = mediaKind(base);
    if (!kind || !base || base.startsWith('._') || name.endsWith('/')) { entry.terminate(); ignoredCount += 1; return; }
    let chunks = [], size = 0, failed = false;
    let resolveTask, rejectTask;
    const task = new Promise((resolve, reject) => { resolveTask = resolve; rejectTask = reject; });
    entry.ondata = (error, data, final) => {
      if (error) { rejectTask(error); return; }
      if (data?.length) {
        size += data.length;
        if (size > MAX_MEDIA) {
          failed = true; chunks = []; entry.terminate();
          rejectTask(new Error(base + ': arquivo maior que 250 MB, limite atual da galeria.'));
          return;
        }
        chunks.push(data);
      }
      if (final && !failed) {
        const blob = new Blob(chunks, { type: MIME[extensionOf(base)] || 'application/octet-stream' });
        chunks = [];
        Promise.resolve(onMedia({ name: base, path: name, kind, blob }))
          .then(() => { mediaCount += 1; resolveTask(); })
          .catch(rejectTask);
      }
    };
    completedTasks.push(task.catch((error) => { onProgress?.({ error }); }));
    entry.start();
  });
  unzip.register(UnzipInflate);
  const reader = file.stream().getReader();
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    unzip.push(part.value, false);
    // Pause ZIP input only after an entry has fully arrived; then finish its upload
    // before reading the next chunk, keeping memory bounded to one media file.
    if (completedTasks.length) {
      const batch = completedTasks.splice(0, completedTasks.length);
      await Promise.all(batch);
    }
  }
  unzip.push(new Uint8Array(0), true);
  if (completedTasks.length) await Promise.all(completedTasks.splice(0));
  return { mediaCount, ignoredCount };
}

export default function Importer({ onImported }) {
  const [files, setFiles] = React.useState([]);
  const [status, setStatus] = React.useState('');
  const [error, setError] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [progress, setProgress] = React.useState({ done: 0, total: 0, file: 0, files: 0, mediaDone: 0, mediaTotal: 0 });
  const [previews, setPreviews] = React.useState([]);
  const [report, setReport] = React.useState(null);

  async function inspect(selected) {
    setError(''); setStatus(''); setReport(null);
    const additions = [];
    try {
      for (const file of selected) {
        if (file.size > MAX_ARCHIVE) throw new Error(file.name + ': ultrapassa o limite de 2,5 GB.');
        const result = await readChatFromZip(file);
        const parsed = parseChat(result.text);
        if (!parsed.length) throw new Error(file.name + ': não reconheci mensagens no TXT. Confira o formato da exportação.');
        additions.push({ id: file.name + '-' + file.size + '-' + file.lastModified, file, groupName: groupNameFromZip(file.name, result.chatName), count: parsed.length, senders: new Set(parsed.map((m) => m.sender)).size, first: parsed[0].sent_at, last: parsed.at(-1).sent_at });
      }
      setFiles((current) => [...current.filter((item) => !additions.some((next) => next.id === item.id)), ...additions]);
      setPreviews((current) => [...current.filter((item) => !additions.some((next) => next.id === item.id)), ...additions]);
    } catch (e) { setError(e.message || 'Não foi possível ler os arquivos selecionados.'); }
  }

  async function importAll() {
    if (!files.length || busy) return;
    setBusy(true); setError(''); setStatus('Preparando importação…'); setReport(null);
    const totals = { groups: 0, messages: 0, media: 0, duplicates: 0, failed: [], ignored: 0 };
    try {
      const { data: authData, error: authError } = await supabase.auth.getSession();
      if (authError || !authData.session?.access_token) throw new Error('Sua sessão expirou. Entre novamente no Tribunal.');
      const userId = authData.session.user.id, accessToken = authData.session.access_token;
      for (let fileIndex = 0; fileIndex < files.length; fileIndex += 1) {
        const item = files[fileIndex];
        setStatus('Lendo conversa de ' + item.groupName + '…');
        setProgress({ done: 0, total: item.count, file: fileIndex + 1, files: files.length, mediaDone: 0, mediaTotal: 0 });
        const result = await readChatFromZip(item.file);
        const parsed = parseChat(result.text);
        const group = await getOrCreateGroup(item.groupName);
        const people = [...new Set(parsed.map((m) => m.sender).filter((name) => name !== group.name))];
        const memberRows = await Promise.all(people.map(async (name) => ({ display_name: name, slug: clean(name) + '-' + (await sha(name)).slice(0, 8), is_active: true })));
        const memberMap = new Map();
        for (let i = 0; i < memberRows.length; i += 100) {
          const { data, error: memberError } = await supabase.from('members').upsert(memberRows.slice(i, i + 100), { onConflict: 'slug' }).select('id,display_name');
          if (memberError) throw memberError;
          data.forEach((member) => memberMap.set(member.display_name, member.id));
        }
        const counts = new Map();
        for (let i = 0; i < parsed.length; i += BATCH) {
          const slice = parsed.slice(i, i + BATCH);
          const rows = await Promise.all(slice.map(async (message, offset) => {
            const memberId = message.sender === group.name ? null : memberMap.get(message.sender) ?? null;
            if (memberId) counts.set(memberId, (counts.get(memberId) ?? 0) + 1);
            return { group_id: group.id, member_id: memberId, source_message_key: await sha(group.id + '\u001f' + (i + offset) + '\u001f' + message.sent_at + '\u001f' + message.sender + '\u001f' + message.body), sender_name_original: message.sender, body: message.body, message_type: classify(message.body, message.sender === group.name), sent_at: message.sent_at, metadata: { imported_from: item.file.name, imported_group_name: item.groupName } };
          }));
          const { error: insertError } = await supabase.from('messages').upsert(rows, { onConflict: 'group_id,source_message_key', ignoreDuplicates: true });
          if (insertError) throw insertError;
          const done = Math.min(i + BATCH, parsed.length);
          setProgress((p) => ({ ...p, done, total: parsed.length }));
          setStatus(group.name + ': ' + done.toLocaleString('pt-BR') + ' / ' + parsed.length.toLocaleString('pt-BR') + ' mensagens');
        }
        const membershipRows = [...counts.entries()].map(([member_id, message_count]) => ({ group_id: group.id, member_id, message_count }));
        for (let i = 0; i < membershipRows.length; i += 100) {
          const { error: membershipError } = await supabase.from('group_members').upsert(membershipRows.slice(i, i + 100), { onConflict: 'group_id,member_id' });
          if (membershipError) throw membershipError;
        }
        const { error: groupError } = await supabase.from('chat_groups').update({ imported_at: new Date().toISOString(), source_file_name: item.file.name }).eq('id', group.id);
        if (groupError) throw groupError;
        totals.groups += 1; totals.messages += parsed.length;

        setStatus(group.name + ': extraindo e enviando fotos, vídeos, áudios e documentos…');
        const extracted = await extractMedia(item.file, async (media) => {
          const digest = await sha256File(new File([media.blob], media.name, { type: media.blob.type }));
          const { data: duplicate, error: duplicateError } = await supabase.from('gallery_assets').select('id').eq('content_sha256', digest).limit(1);
          if (duplicateError) throw duplicateError;
          if (duplicate?.length) { totals.duplicates += 1; return; }
          const original = new File([media.blob], media.name, { type: media.blob.type || MIME[extensionOf(media.name)] || 'application/octet-stream' });
          let optimized = media.kind === 'image'
            ? await optimizePhoto(original)
            : { main: original, thumbnail: null, contentType: original.type, extension: extensionOf(media.name), width: null, height: null };
          const id = crypto.randomUUID(), ext = optimized.extension || extensionOf(media.name);
          const storagePath = `gallery/${id}.${ext || 'bin'}`;
          try {
            await uploadResumable(optimized.main, storagePath, optimized.contentType || original.type, accessToken, (fraction) => {
              setStatus(`${group.name}: ${media.name} · ${Math.round(fraction * 100)}% enviado`);
            });
            let thumbnailPath = null;
            if (optimized.thumbnail) {
              thumbnailPath = `thumbnails/${id}.webp`;
              const { error: thumbError } = await supabase.storage.from(BUCKET).upload(thumbnailPath, optimized.thumbnail, { contentType: 'image/webp', upsert: false });
              if (thumbError) throw thumbError;
            }
            const { error: insertError } = await supabase.from('gallery_assets').insert({
              id, group_id: group.id, uploaded_by: userId, storage_path: storagePath, thumbnail_path: thumbnailPath,
              original_filename: original.name, media_kind: media.kind, mime_type: optimized.contentType || original.type,
              file_size_bytes: optimized.main.size, width: optimized.width, height: optimized.height,
              status: 'pending', content_sha256: digest,
              metadata: { source: 'whatsapp_zip_import', archive_name: item.file.name, archive_entry: media.path, original_bytes: original.size, imported_at: new Date().toISOString() },
            });
            if (insertError) throw insertError;
            totals.media += 1;
          } catch (uploadError) {
            await supabase.storage.from(BUCKET).remove([storagePath, ...(thumbnailPath ? [thumbnailPath] : [])]);
            totals.failed.push(media.name + ': ' + (uploadError.message || 'falha no upload'));
          }
        }, ({ error: mediaError }) => { if (mediaError) totals.failed.push(mediaError.message || 'Falha ao extrair mídia'); });
        totals.ignored += extracted.ignoredCount;
      }
      setReport(totals);
      setStatus('Importação concluída. Mensagens, participantes e mídias processados.');
      setFiles([]); setPreviews([]); onImported?.();
    } catch (e) {
      setError(e.message || 'Falha durante a importação. Os grupos e arquivos concluídos antes do erro foram preservados.');
      setReport(totals);
    } finally { setBusy(false); }
  }

  const totalMessages = previews.reduce((sum, item) => sum + item.count, 0);
  const totalBytes = files.reduce((sum, item) => sum + item.file.size, 0);
  return <section className="import-panel">
    <div className="import-heading"><div><div className="eyebrow">03 / CARGA DO ACERVO</div><h2>Central de importação</h2><p>Selecione várias exportações ZIP. O nome de cada arquivo identifica o grupo; grupos novos são cadastrados automaticamente.</p></div><Upload size={22}/></div>
    <div className="import-general-drop">
      <label className="file-picker"><FileArchive size={16}/> SELECIONAR ZIP(S) DO WHATSAPP<input type="file" accept=".zip,application/zip" multiple disabled={busy} onChange={(event) => { if (event.target.files?.length) inspect([...event.target.files]); event.target.value = ''; }}/></label>
      <p>Até 2,5 GB por ZIP. Leitura em fluxo, sem enviar o ZIP inteiro ao servidor. Cada mídia é extraída individualmente e enviada em transferência retomável.</p>
    </div>
    {previews.length > 0 && <div className="import-general-list">
      <div className="import-general-summary"><strong>{previews.length} grupo(s) identificado(s)</strong><span>{totalMessages.toLocaleString('pt-BR')} mensagens · {(totalBytes / (1024 ** 3)).toFixed(2)} GB selecionados</span></div>
      {previews.map((item) => <article className="import-general-item" key={item.id}><FileArchive size={18}/><div><strong>{item.groupName}</strong><small>{item.file.name} · {formatBytes(item.file.size)}</small><small>{item.count.toLocaleString('pt-BR')} mensagens · {item.senders} remetentes · {new Date(item.first).toLocaleDateString('pt-BR')} a {new Date(item.last).toLocaleDateString('pt-BR')}</small></div><button type="button" disabled={busy} aria-label={'Remover ' + item.file.name} onClick={() => { setFiles((current) => current.filter((entry) => entry.id !== item.id)); setPreviews((current) => current.filter((entry) => entry.id !== item.id)); }}><X size={16}/></button></article>)}
      <button type="button" className="import-submit" disabled={busy || !files.length} onClick={importAll}>{busy ? <LoaderCircle className="spin" size={15}/> : <Upload size={15}/>} {busy ? 'IMPORTANDO ACERVO…' : 'IMPORTAR TODOS OS GRUPOS'}</button>
    </div>}
    {busy && <div className="import-progress"><div><span>{progress.file}/{progress.files} · {status}</span><b>{progress.total ? Math.round(progress.done / progress.total * 100) : 0}%</b></div><progress max={progress.total || 1} value={progress.done}/></div>}
    {status && !busy && <p className="import-success"><CheckCircle2 size={16}/>{status}</p>}
    {error && <p className="import-error"><AlertTriangle size={16}/>{error}</p>}
    {report && <div className="import-general-summary"><strong>Resumo desta carga</strong><span>{report.groups} grupos · {report.messages.toLocaleString('pt-BR')} mensagens · {report.media} mídias enviadas · {report.duplicates} duplicadas ignoradas</span>{report.failed.length > 0 && <details><summary>{report.failed.length} arquivo(s) não processados</summary>{report.failed.map((item) => <small key={item}>{item}</small>)}</details>}</div>}
    <p className="import-general-note"><Images size={14}/> Fotos, vídeos, áudios e documentos entram na galeria como pendentes de aprovação. Limite de 250 MB por mídia. Arquivos não reconhecidos são ignorados; nada é publicado automaticamente.</p>
  </section>;
}
