import React from 'react';
import heic2any from 'heic2any';
import { supabase } from '../lib/supabase';
import { optimizePhoto, createVideoThumbnail, sha256File, formatBytes } from '../lib/media-optimizer';
import ArchiveImporter from './ArchiveImporter';
import { Images, Upload, LoaderCircle, CheckCircle2, XCircle, ImagePlus, Film, Tags, CheckSquare, Square, Users, Save, MessageSquare } from 'lucide-react';

const BUCKET = 'tribunal-gallery';
const MAX_UPLOAD = 250 * 1024 * 1024;
const HEIC_TYPES = ['image/heic', 'image/heif', 'image/heic-sequence', 'image/heif-sequence'];
const IMAGE_EXTENSIONS = new Set(['jpg','jpeg','png','webp','gif','avif','bmp','tif','tiff','svg','ico','heic','heif','jxl','raw','cr2','cr3','nef','nrw','arw','dng','orf','rw2','raf','pef','srw','3fr','ari','bay','cap','data','dcs','dcr','drf','eip','erf','fff','gpr','iiq','k25','kdc','mdc','mef','mos','mrw','obm','ptx','pxn','r3d','rwz','x3f']);
const VIDEO_EXTENSIONS = new Set(['mp4','m4v','mov','qt','webm','mkv','avi','mpg','mpeg','mpe','mpv','m2v','m4v','3gp','3g2','ogv','ogg','wmv','asf','flv','f4v','vob','mts','m2ts','ts','mxf','rm','rmvb','divx','hevc','h264','h265']);
const VIDEO_MIME_BY_EXTENSION = { mp4:'video/mp4', m4v:'video/mp4', mov:'video/quicktime', qt:'video/quicktime', webm:'video/webm', ogv:'video/ogg', ogg:'video/ogg', '3gp':'video/3gpp', '3g2':'video/3gpp2', avi:'video/x-msvideo', mkv:'video/x-matroska', mpg:'video/mpeg', mpeg:'video/mpeg', wmv:'video/x-ms-wmv', flv:'video/x-flv', mxf:'application/mxf', mts:'video/mp2t', m2ts:'video/mp2t', ts:'video/mp2t' };
function getMediaKind(file) {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const mime = file.type?.toLowerCase() || '';
  if (mime.startsWith('image/') || IMAGE_EXTENSIONS.has(ext)) return 'image';
  if (mime.startsWith('video/') || VIDEO_EXTENSIONS.has(ext)) return 'video';
  return null;
}

function isHeicAsset(asset) {
  const extension = asset.original_filename?.split('.').pop()?.toLowerCase();
  return HEIC_TYPES.includes(asset.mime_type?.toLowerCase()) || ['heic', 'heif'].includes(extension);
}

function HeicPreview({ src, alt }) {
  const [preview, setPreview] = React.useState('');
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    let objectUrl = '';
    async function convert() {
      try {
        const response = await fetch(src);
        if (!response.ok) throw new Error('Falha ao buscar HEIC');
        const original = await response.blob();
        const converted = await heic2any({ blob: original, toType: 'image/jpeg', quality: 0.88 });
        const jpeg = Array.isArray(converted) ? converted[0] : converted;
        objectUrl = URL.createObjectURL(jpeg);
        if (active) setPreview(objectUrl);
      } catch {
        if (active) setFailed(true);
      }
    }
    convert();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  if (preview) return <img src={preview} alt={alt} loading="lazy"/>;
  if (failed) return <div className="gallery-heic-fallback">PRÉVIA INDISPONÍVEL · USE O DOWNLOAD</div>;
  return <div className="gallery-heic-fallback"><LoaderCircle className="spin" size={22}/> CONVERTENDO HEIC…</div>;
}

export default function Gallery({ isAdmin, memberId = null }) {
  const [assets, setAssets] = React.useState([]);
  const [members, setMembers] = React.useState([]);
  const [groups, setGroups] = React.useState([]);
  const [filter, setFilter] = React.useState('approved');
  const [collection, setCollection] = React.useState('evidence');
  const [groupId, setGroupId] = React.useState('');
  const [files, setFiles] = React.useState([]);
  const [caption, setCaption] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [message, setMessage] = React.useState('');
  const [error, setError] = React.useState('');
  const [selectedAssets, setSelectedAssets] = React.useState([]);
  const [bulkMembers, setBulkMembers] = React.useState([]);
  const [tagDrafts, setTagDrafts] = React.useState({});
  const [lightboxAsset, setLightboxAsset] = React.useState(null);

  React.useEffect(() => {
    if (!lightboxAsset) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setLightboxAsset(null); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [lightboxAsset]);

  async function load() {
    setLoading(true); setError('');
    try {
      const [assetResult, memberResult, groupResult, tagResult] = await Promise.all([
        supabase.from('gallery_assets')
          .select('id,group_id,sender_member_id,storage_path,thumbnail_path,original_filename,media_kind,mime_type,file_size_bytes,width,height,caption,taken_at,status,created_at,content_sha256,metadata')
          .eq('status', isAdmin && filter === 'pending' ? 'pending' : 'approved')
          .order('created_at', { ascending: false }).limit(250),
        supabase.from('members').select('id,display_name').order('display_name'),
        supabase.from('chat_groups').select('id,name').order('name'),
        supabase.from('gallery_asset_people').select('asset_id,member_id,status'),
      ]);
      if (assetResult.error) throw assetResult.error;
      if (memberResult.error) throw memberResult.error;
      if (groupResult.error) throw groupResult.error;
      if (tagResult.error) throw tagResult.error;
      let rows = (assetResult.data || []).filter((row) => collection === 'stickers' ? row.media_kind === 'sticker' : row.media_kind !== 'sticker');
      if (memberId) {
        const links = (tagResult.data || []).filter((link) => link.member_id === memberId && link.status === 'approved');
        const ids = new Set(links.map((link) => link.asset_id));
        rows = rows.filter((row) => row.sender_member_id === memberId || ids.has(row.id));
      }
      const tagsByAsset = new Map();
      (tagResult.data || []).forEach((link) => {
        if (!tagsByAsset.has(link.asset_id)) tagsByAsset.set(link.asset_id, []);
        tagsByAsset.get(link.asset_id).push(link);
      });
      const withUrls = await Promise.all(rows.map(async (row) => {
        const paths = [row.thumbnail_path || row.storage_path, row.storage_path].filter(Boolean);
        const signed = await Promise.all(paths.map((path) => supabase.storage.from(BUCKET).createSignedUrl(path, 3600)));
        return { ...row, people: tagsByAsset.get(row.id) || [], previewUrl: signed[0]?.data?.signedUrl || '', mediaUrl: signed.at(-1)?.data?.signedUrl || '' };
      }));
      setAssets(withUrls);
      const excludedMemberNames = new Set(['você', 'meta ai', 'os bão ala solteira']);
      setMembers((memberResult.data || []).filter((member) =>
        !excludedMemberNames.has((member.display_name || '').trim().toLocaleLowerCase('pt-BR'))
      ));
      setGroups(groupResult.data || []);
      setSelectedAssets((old) => old.filter((id) => withUrls.some((asset) => asset.id === id)));
    } catch (e) { setError(e.message || 'Não foi possível carregar a galeria.'); }
    finally { setLoading(false); }
  }

  React.useEffect(() => { load(); }, [filter, collection, memberId, isAdmin]);

  async function uploadFiles() {
    if (!files.length) return;
    setBusy(true); setError(''); setMessage('');
    try {
      let uploaded = 0;
      for (const file of files) {
        if (file.size > MAX_UPLOAD) throw new Error(`${file.name}: limite atual de 250 MB por arquivo.`);
        const extension = file.name.split('.').pop()?.toLowerCase() || '';
        const isHeic = ['heic', 'heif'].includes(extension) || HEIC_TYPES.includes(file.type.toLowerCase());
        const mediaKind = getMediaKind(file);
        if (!mediaKind) throw new Error(`${file.name}: formato não suportado.`);
        const hash = await sha256File(file);
        const { data: duplicate, error: duplicateError } = await supabase.from('gallery_assets').select('id').eq('content_sha256', hash).limit(1);
        if (duplicateError) throw duplicateError;
        if (duplicate?.length) continue;
        const optimized = mediaKind === 'image' ? await optimizePhoto(file) : {
          main: file, ...(await createVideoThumbnail(file).catch(() => null)), contentType: file.type || VIDEO_MIME_BY_EXTENSION[extension] || 'application/octet-stream', extension: extension || 'bin',
        };
        const id = crypto.randomUUID();
        const storagePath = `gallery/${id}.${optimized.extension}`;
        const { error: uploadError } = await supabase.storage.from(BUCKET).upload(storagePath, optimized.main, { contentType: optimized.contentType, upsert: false });
        if (uploadError) throw uploadError;
        let thumbnailPath = null;
        if (optimized.thumbnail) {
          thumbnailPath = `thumbnails/${id}.webp`;
          const { error: thumbError } = await supabase.storage.from(BUCKET).upload(thumbnailPath, optimized.thumbnail, { contentType: 'image/webp', upsert: false });
          if (thumbError) { await supabase.storage.from(BUCKET).remove([storagePath]); throw thumbError; }
        }
        const { data: userData } = await supabase.auth.getUser();
        const { error: insertError } = await supabase.from('gallery_assets').insert({
          id, group_id: groupId || null, uploaded_by: userData.user.id, storage_path: storagePath,
          thumbnail_path: thumbnailPath, original_filename: file.name, media_kind: mediaKind,
          mime_type: optimized.contentType, file_size_bytes: optimized.main.size, width: optimized.width, height: optimized.height,
          caption: caption.trim() || null, status: 'pending', content_sha256: hash,
          metadata: { original_bytes: file.size, optimized_bytes: optimized.main.size, optimized: mediaKind === 'image' && optimized.contentType === 'image/webp' },
        });
        if (insertError) {
          await supabase.storage.from(BUCKET).remove([storagePath, ...(thumbnailPath ? [thumbnailPath] : [])]);
          throw insertError;
        }
        uploaded++;
      }
      setMessage(uploaded ? `${uploaded} arquivo(s) enviado(s) para revisão.` : 'Todos os arquivos selecionados já estavam no acervo.');
      setFiles([]); setCaption(''); await load();
    } catch (e) { setError(e.message || 'Falha no envio.'); }
    finally { setBusy(false); }
  }

  async function moderateMany(status, ids = selectedAssets) {
    if (!ids.length) return;
    setBusy(true); setError('');
    const { error: updateError } = await supabase.from('gallery_assets').update({
      status, approved_at: status === 'approved' ? new Date().toISOString() : null,
    }).in('id', ids);
    if (updateError) setError(updateError.message);
    else {
      setMessage(`${ids.length} arquivo(s) ${status === 'approved' ? 'aprovado(s)' : 'rejeitado(s)'}.`);
      setSelectedAssets((old) => old.filter((id) => !ids.includes(id)));
      if (filter === 'pending') {
        setAssets((old) => old.filter((asset) => !ids.includes(asset.id)));
      } else {
        setAssets((old) => old.map((asset) => ids.includes(asset.id)
          ? { ...asset, status, approved_at: status === 'approved' ? new Date().toISOString() : null }
          : asset));
      }
    }
    setBusy(false);
  }

  async function saveTags(assetIds, memberIds) {
    if (!assetIds.length || !memberIds.length) return;
    setBusy(true); setError('');
    try {
      const { data: userData } = await supabase.auth.getUser();
      const rows = assetIds.flatMap((asset_id) => memberIds.map((member_id) => ({
        asset_id, member_id, tagged_by: userData.user.id, status: 'pending',
      })));
      for (let i = 0; i < rows.length; i += 500) {
        const { error: insertError } = await supabase.from('gallery_asset_people').upsert(rows.slice(i, i + 500), {
          onConflict: 'asset_id,member_id', ignoreDuplicates: true,
        });
        if (insertError) throw insertError;
      }
      if (isAdmin) {
        const { error: approveError } = await supabase.from('gallery_asset_people').update({
          status: 'approved', approved_at: new Date().toISOString(),
        }).in('asset_id', assetIds).in('member_id', memberIds);
        if (approveError) throw approveError;
      }
      const savedAt = new Date().toISOString();
      const savedStatus = isAdmin ? 'approved' : 'pending';
      setAssets((old) => old.map((asset) => {
        if (!assetIds.includes(asset.id)) return asset;
        const existing = asset.people || [];
        const people = [...existing];
        memberIds.forEach((member_id) => {
          const index = people.findIndex((person) => person.member_id === member_id);
          const next = { asset_id: asset.id, member_id, tagged_by: userData.user.id, status: savedStatus, ...(isAdmin ? { approved_at: savedAt } : {}) };
          if (index >= 0) people[index] = { ...people[index], ...next };
          else people.push(next);
        });
        return { ...asset, people };
      }));
      setMessage(`${memberIds.length} participante(s) associado(s) a ${assetIds.length} arquivo(s). ${isAdmin ? 'Associações confirmadas.' : 'Marcações aguardam confirmação.'}`);
      setBulkMembers([]);
    } catch (e) { setError(e.message || 'Não foi possível salvar as marcações.'); }
    finally { setBusy(false); }
  }

  function toggleValue(list, value) {
    return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
  }

  const allVisibleSelected = assets.length > 0 && assets.every((asset) => selectedAssets.includes(asset.id));

  const memberNameById = new Map(members.map((member) => [member.id, member.display_name]));

  return <section className="gallery-area">
    <div className="area-masthead evidence-masthead">
      <div className="masthead-sticker"><Images size={19}/><span>PROVAS<br/>INDEXADAS</span></div>
      <div className="eyebrow">SETOR 04 · ARQUIVO DE EVIDÊNCIAS</div>
      <h1>{memberId ? <>Aparições <em>documentadas.</em></> : collection === 'stickers' ? <>Acervo de <em>figurinhas.</em></> : <>Sala de <em>evidências.</em></>}</h1>
      <p>{memberId ? 'Imagens associadas a este prontuário, conforme as marcações aprovadas no acervo.' : 'Fotos, vídeos e áudios preservados como provas. A autoria é vinculada automaticamente pelo remetente da mensagem.'}</p>
      <div className="masthead-meta"><span>ACERVO MODERADO</span><span>REGISTROS DE IMAGEM E VÍDEO</span>{isAdmin && <span>TRIAGEM ADMINISTRATIVA ATIVA</span>}</div>
    </div>
    {!memberId && <div className="gallery-filters gallery-collections"><button className={collection==='evidence'?'active':''} onClick={()=>setCollection('evidence')}>PROVAS · IMAGENS, VÍDEOS E ÁUDIOS</button><button className={collection==='stickers'?'active':''} onClick={()=>setCollection('stickers')}>ACERVO DE FIGURINHAS</button></div>}
    {isAdmin && !memberId && <ArchiveImporter onImported={load} />}
    <div className="gallery-upload">
      <div className="gallery-upload-head"><ImagePlus size={22}/><div><strong>Contribuir com o arquivo</strong><small>Até 250 MB por arquivo · envio manual de fotos e vídeos</small></div></div>
      <input type="file" accept="image/*,video/*,.heic,.heif,.avif,.tif,.tiff,.bmp,.svg,.jxl,.raw,.cr2,.cr3,.nef,.arw,.dng,.orf,.rw2,.raf,.pef,.srw,.mp4,.m4v,.mov,.qt,.webm,.mkv,.avi,.mpg,.mpeg,.mpe,.mpv,.m2v,.3gp,.3g2,.ogv,.ogg,.wmv,.asf,.flv,.f4v,.vob,.mts,.m2ts,.ts,.mxf,.rm,.rmvb,.divx,.hevc,.h264,.h265" multiple onChange={(e) => setFiles([...e.target.files || []])} disabled={busy}/>
      {files.length > 0 && <div className="gallery-file-list">{files.map((file) => <span key={file.name}>{file.name} · {formatBytes(file.size)}</span>)}</div>}
      <div className="gallery-upload-options">
        <select value={groupId} onChange={(e) => setGroupId(e.target.value)}><option value="">Grupo (opcional)</option>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
        <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Legenda opcional..."/>
        <button type="button" className="import-submit" disabled={busy || !files.length} onClick={uploadFiles}>{busy ? <LoaderCircle className="spin" size={15}/> : <Upload size={15}/>} ENVIAR PARA REVISÃO</button>
      </div>
    </div>
    {isAdmin && <div className="gallery-filters"><button className={filter==='approved'?'active':''} onClick={()=>{setFilter('approved');setSelectedAssets([]);}}>Publicadas</button><button className={filter==='pending'?'active':''} onClick={()=>{setFilter('pending');setSelectedAssets([]);}}>Pendentes</button></div>}
    {message && <p className="import-success"><CheckCircle2 size={16}/>{message}</p>}
    {error && <p className="import-error">{error}</p>}
    {isAdmin && filter === 'pending' && assets.length > 0 && <div className="gallery-bulk-panel">
      <div className="gallery-bulk-top"><strong><Users size={17}/> TRIAGEM EM LOTE</strong><span>{selectedAssets.length} de {assets.length} selecionados</span><button type="button" onClick={() => setSelectedAssets(allVisibleSelected ? [] : assets.map((asset) => asset.id))}>{allVisibleSelected ? 'LIMPAR SELEÇÃO' : 'SELECIONAR TODOS'}</button></div>
      <div className="gallery-bulk-tags"><div><b>Associar participantes aos arquivos selecionados</b><small>Uma foto pode ter vários integrantes. Cada associação fica registrada individualmente.</small></div>
        <div className="gallery-member-checks">{members.map((m) => <label key={m.id}><input type="checkbox" checked={bulkMembers.includes(m.id)} onChange={() => setBulkMembers((old) => toggleValue(old, m.id))}/>{m.display_name}</label>)}</div>
        <button type="button" className="import-submit" disabled={busy || !selectedAssets.length || !bulkMembers.length} onClick={() => saveTags(selectedAssets, bulkMembers)}><Tags size={15}/> APLICAR MARCAÇÕES NOS SELECIONADOS</button>
      </div>
      <div className="gallery-bulk-actions"><button type="button" disabled={busy || !selectedAssets.length} onClick={() => moderateMany('approved')}><CheckCircle2 size={15}/> APROVAR SELECIONADOS</button><button type="button" disabled={busy || !selectedAssets.length} onClick={() => moderateMany('rejected')}><XCircle size={15}/> REJEITAR SELECIONADOS</button></div>
    </div>}
    {loading ? <div className="empty-state"><LoaderCircle className="spin" size={20}/> CARREGANDO FOTOGRAFIAS...</div> : assets.length === 0 ? <div className="empty-state"><Images size={20}/> Ainda não há arquivos nesta seção.</div> :
      <div className="gallery-grid">{assets.map((asset) => {
        const approvedPeople = asset.people.filter((p) => p.status === 'approved').map((p) => p.member_id);
        const pendingPeople = asset.people.filter((p) => p.status === 'pending').map((p) => p.member_id);
        const draft = tagDrafts[asset.id] ?? [...new Set([...approvedPeople, ...pendingPeople])];
        return <article className="gallery-card" key={asset.id}>
          {isAdmin && filter === 'pending' && <label className="gallery-select-card"><input type="checkbox" checked={selectedAssets.includes(asset.id)} onChange={() => setSelectedAssets((old) => toggleValue(old, asset.id))}/> SELECIONAR PARA LOTE</label>}
          <button type="button" className="gallery-media" onClick={() => setLightboxAsset(asset)} aria-label={`Ampliar ${asset.caption || asset.original_filename}`}>
            {asset.media_kind === 'image' || asset.media_kind === 'sticker' ? (isHeicAsset(asset) && !asset.thumbnail_path ? <HeicPreview src={asset.mediaUrl} alt={asset.caption || asset.original_filename}/> : <img src={asset.previewUrl || asset.mediaUrl} alt={asset.caption || asset.original_filename} loading="lazy"/>) : asset.media_kind === 'audio' ? <span className="gallery-video-thumb"><MessageSquare size={18}/> ÁUDIO · REPRODUZIR</span> : asset.thumbnail_path ? <span className="gallery-video-thumb"><img src={asset.previewUrl} alt={asset.caption || asset.original_filename} loading="lazy"/><span><Film size={18}/> ASSISTIR VÍDEO</span></span> : <span className="gallery-video-thumb"><Film size={24}/><span>ASSISTIR VÍDEO</span></span>}
          </button>
          <div className="gallery-card-info"><div className="evidence-identification"><span>PROVA · {asset.id.slice(0,8).toUpperCase()}</span><b className={`evidence-state evidence-state-${asset.status}`}>{asset.status === 'approved' ? 'APROVADA' : asset.status === 'pending' ? 'EM ANÁLISE' : asset.status.toUpperCase()}</b></div><strong>{asset.caption || asset.original_filename}</strong><small>{asset.media_kind.toUpperCase()} · {formatBytes(asset.file_size_bytes)} · {new Date(asset.created_at).toLocaleDateString('pt-BR')}</small>{(asset.sender_member_id || asset.metadata?.sender_name) && <small className="evidence-author">ENVIADO POR: {memberNameById.get(asset.sender_member_id) || asset.metadata?.sender_name}</small>}
            {isAdmin && <div className="gallery-individual-tags"><b><Tags size={14}/> QUEM APARECE NESTA FOTO?</b><div className="gallery-member-checks">{members.map((m) => <label key={m.id}><input type="checkbox" checked={draft.includes(m.id)} onChange={() => setTagDrafts((old) => ({...old,[asset.id]:toggleValue(draft,m.id)}))}/>{m.display_name}</label>)}</div><button type="button" className="gallery-save-tags" disabled={busy || !draft.length} onClick={() => saveTags([asset.id],draft)}><Save size={14}/> SALVAR PARTICIPANTES</button></div>}
            {!isAdmin && asset.people.filter((p) => p.status === 'approved').length > 0 && <small>Participantes associados: {asset.people.filter((p) => p.status === 'approved').map((p) => members.find((m) => m.id === p.member_id)?.display_name).filter(Boolean).join(', ')}</small>}
            {isAdmin && filter==='pending' && <div className="gallery-moderation"><button type="button" onClick={()=>moderateMany('approved',[asset.id])}><CheckCircle2 size={15}/> APROVAR</button><button type="button" onClick={()=>moderateMany('rejected',[asset.id])}><XCircle size={15}/> REJEITAR</button></div>}
          </div>
        </article>;
      })}</div>}
    {lightboxAsset && <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label="Visualização ampliada" onMouseDown={(event) => { if (event.target === event.currentTarget) setLightboxAsset(null); }}>
      <button type="button" className="lightbox-close" onClick={() => setLightboxAsset(null)} aria-label="Fechar visualização">×</button>
      <div className="lightbox-content">
        {lightboxAsset.media_kind === 'image' || lightboxAsset.media_kind === 'sticker'
          ? (isHeicAsset(lightboxAsset) && !lightboxAsset.thumbnail_path ? <HeicPreview src={lightboxAsset.mediaUrl} alt={lightboxAsset.caption || lightboxAsset.original_filename}/> : <img src={lightboxAsset.previewUrl || lightboxAsset.mediaUrl} alt={lightboxAsset.caption || lightboxAsset.original_filename}/> )
          : lightboxAsset.media_kind === 'audio' ? <audio src={lightboxAsset.mediaUrl} controls autoPlay /> : <video src={lightboxAsset.mediaUrl} controls autoPlay playsInline />}
        <p>{lightboxAsset.caption || lightboxAsset.original_filename}</p>
      </div>
    </div>}
  </section>;
}
