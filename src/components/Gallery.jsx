import React from 'react';
import { supabase } from '../lib/supabase';
import { optimizePhoto, sha256File, formatBytes } from '../lib/media-optimizer';
import ArchiveImporter from './ArchiveImporter';
import { Images, Upload, LoaderCircle, CheckCircle2, XCircle, ImagePlus, Film, Tags } from 'lucide-react';

const BUCKET = 'tribunal-gallery';
const MAX_UPLOAD = 50 * 1024 * 1024;

export default function Gallery({ isAdmin, memberId = null }) {
  const [assets, setAssets] = React.useState([]);
  const [members, setMembers] = React.useState([]);
  const [groups, setGroups] = React.useState([]);
  const [filter, setFilter] = React.useState('approved');
  const [groupId, setGroupId] = React.useState('');
  const [selectedMember, setSelectedMember] = React.useState('');
  const [files, setFiles] = React.useState([]);
  const [caption, setCaption] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [message, setMessage] = React.useState('');
  const [error, setError] = React.useState('');

  async function load() {
    setLoading(true); setError('');
    try {
      const [assetResult, memberResult, groupResult] = await Promise.all([
        supabase.from('gallery_assets')
          .select('id,group_id,storage_path,thumbnail_path,original_filename,media_kind,mime_type,file_size_bytes,width,height,caption,taken_at,status,created_at,content_sha256')
          .eq('status', isAdmin && filter === 'pending' ? 'pending' : 'approved')
          .order('created_at', { ascending: false }).limit(250),
        supabase.from('members').select('id,display_name').order('display_name'),
        supabase.from('chat_groups').select('id,name').order('name'),
      ]);
      if (assetResult.error) throw assetResult.error;
      if (memberResult.error) throw memberResult.error;
      if (groupResult.error) throw groupResult.error;
      let rows = assetResult.data || [];
      if (memberId) {
        const { data: links, error: linkError } = await supabase.from('gallery_asset_people').select('asset_id').eq('member_id', memberId).eq('status', 'approved');
        if (linkError) throw linkError;
        const ids = new Set((links || []).map((link) => link.asset_id));
        rows = rows.filter((row) => ids.has(row.id));
      }
      const withUrls = await Promise.all(rows.map(async (row) => {
        const paths = [row.thumbnail_path || row.storage_path, row.storage_path].filter(Boolean);
        const signed = await Promise.all(paths.map((path) => supabase.storage.from(BUCKET).createSignedUrl(path, 3600)));
        return { ...row, previewUrl: signed[0]?.data?.signedUrl || '', mediaUrl: signed.at(-1)?.data?.signedUrl || '' };
      }));
      setAssets(withUrls);
      setMembers(memberResult.data || []);
      setGroups(groupResult.data || []);
    } catch (e) { setError(e.message || 'Não foi possível carregar a galeria.'); }
    finally { setLoading(false); }
  }

  React.useEffect(() => { load(); }, [filter, memberId, isAdmin]);

  async function uploadFiles() {
    if (!files.length) return;
    setBusy(true); setError(''); setMessage('');
    try {
      let uploaded = 0;
      for (const file of files) {
        if (file.size > MAX_UPLOAD) throw new Error(`${file.name}: limite de 50 MB por arquivo nesta primeira versão.`);
        const mediaKind = file.type.startsWith('video/') ? 'video' : file.type.startsWith('image/') ? 'image' : null;
        if (!mediaKind) throw new Error(`${file.name}: formato não suportado.`);
        const hash = await sha256File(file);
        const { data: duplicate, error: duplicateError } = await supabase.from('gallery_assets').select('id').eq('content_sha256', hash).limit(1);
        if (duplicateError) throw duplicateError;
        if (duplicate?.length) continue;

        const optimized = mediaKind === 'image' ? await optimizePhoto(file) : {
          main: file, thumbnail: null, contentType: file.type, extension: file.name.split('.').pop()?.toLowerCase() || 'mp4',
          width: null, height: null, originalBytes: file.size, optimizedBytes: file.size,
        };
        const id = crypto.randomUUID();
        const storagePath = `gallery/${id}.${optimized.extension}`;
        const { error: uploadError } = await supabase.storage.from(BUCKET).upload(storagePath, optimized.main, {
          contentType: optimized.contentType, upsert: false,
        });
        if (uploadError) throw uploadError;
        let thumbnailPath = null;
        if (optimized.thumbnail) {
          thumbnailPath = `thumbnails/${id}.webp`;
          const { error: thumbError } = await supabase.storage.from(BUCKET).upload(thumbnailPath, optimized.thumbnail, { contentType: 'image/webp', upsert: false });
          if (thumbError) {
            await supabase.storage.from(BUCKET).remove([storagePath]);
            throw thumbError;
          }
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
      setMessage(uploaded ? `${uploaded} arquivo(s) enviado(s) para revisão. Obrigado pela contribuição!` : 'Todos os arquivos selecionados já estavam no acervo.');
      setFiles([]); setCaption(''); await load();
    } catch (e) { setError(e.message || 'Falha no envio.'); }
    finally { setBusy(false); }
  }

  async function moderate(asset, status) {
    setError('');
    const { error: updateError } = await supabase.from('gallery_assets').update({
      status, approved_at: status === 'approved' ? new Date().toISOString() : null,
    }).eq('id', asset.id);
    if (updateError) setError(updateError.message);
    else await load();
  }

  async function tagAsset(asset) {
    if (!selectedMember) return;
    const { data: userData } = await supabase.auth.getUser();
    const { error: tagError } = await supabase.from('gallery_asset_people').insert({
      asset_id: asset.id, member_id: selectedMember, tagged_by: userData.user.id,
      status: 'pending',
    });
    if (tagError) setError(tagError.message);
    else { setMessage(isAdmin ? 'Pessoa associada ao registro.' : 'Marcação enviada para confirmação.'); setSelectedMember(''); }
  }

  return <section className="gallery-area">
    <div className="section-heading"><div><div className="eyebrow">04 / ARQUIVO FOTOGRÁFICO</div><h2>{memberId ? 'Aparições documentadas' : 'Galeria dos Bão'}</h2></div><span className="coming">ACERVO MODERADO</span></div>
    {!memberId && <p className="section-intro">Fotos e vídeos enviados pelo grupo. Imagens são otimizadas no navegador antes do upload; vídeos originais são preservados nesta etapa.</p>}
    {isAdmin && !memberId && <ArchiveImporter onImported={load} />}
    <div className="gallery-upload">
      <div className="gallery-upload-head"><ImagePlus size={22}/><div><strong>Contribuir com o arquivo</strong><small>Até 50 MB por arquivo · fotos e vídeos · publicação após aprovação</small></div></div>
      <input type="file" accept="image/*,video/mp4,video/quicktime,video/webm,video/3gpp" multiple onChange={(e) => setFiles([...e.target.files || []])} disabled={busy}/>
      {files.length > 0 && <div className="gallery-file-list">{files.map((file) => <span key={file.name}>{file.name} · {formatBytes(file.size)}</span>)}</div>}
      <div className="gallery-upload-options">
        <select value={groupId} onChange={(e) => setGroupId(e.target.value)}><option value="">Grupo (opcional)</option>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
        <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Legenda opcional..."/>
        <button type="button" className="import-submit" disabled={busy || !files.length} onClick={uploadFiles}>{busy ? <LoaderCircle className="spin" size={15}/> : <Upload size={15}/>} ENVIAR PARA REVISÃO</button>
      </div>
    </div>
    {isAdmin && <div className="gallery-filters"><button className={filter==='approved'?'active':''} onClick={()=>setFilter('approved')}>Publicadas</button><button className={filter==='pending'?'active':''} onClick={()=>setFilter('pending')}>Pendentes</button></div>}
    {message && <p className="import-success"><CheckCircle2 size={16}/>{message}</p>}
    {error && <p className="import-error">{error}</p>}
    {loading ? <div className="empty-state"><LoaderCircle className="spin" size={20}/> CARREGANDO FOTOGRAFIAS...</div> : assets.length === 0 ? <div className="empty-state"><Images size={20}/> Ainda não há arquivos nesta seção.</div> :
      <div className="gallery-grid">{assets.map((asset) => <article className="gallery-card" key={asset.id}>
        <a href={asset.mediaUrl} target="_blank" rel="noreferrer" className="gallery-media">
          {asset.media_kind === 'image' ? <img src={asset.previewUrl || asset.mediaUrl} alt={asset.caption || asset.original_filename} loading="lazy"/> : <div className="gallery-video"><Film size={36}/><span>VÍDEO</span></div>}
        </a>
        <div className="gallery-card-info"><strong>{asset.caption || asset.original_filename}</strong><small>{asset.media_kind.toUpperCase()} · {formatBytes(asset.file_size_bytes)} · {new Date(asset.created_at).toLocaleDateString('pt-BR')}</small>
          <div className="gallery-tag-row"><select value={selectedMember} onChange={(e)=>setSelectedMember(e.target.value)}><option value="">Associar pessoa...</option>{members.map((m)=><option key={m.id} value={m.id}>{m.display_name}</option>)}</select><button type="button" title="Marcar participante" onClick={()=>tagAsset(asset)} disabled={!selectedMember}><Tags size={15}/></button></div>
          {isAdmin && filter==='pending' && <div className="gallery-moderation"><button type="button" onClick={()=>moderate(asset,'approved')}><CheckCircle2 size={15}/> APROVAR</button><button type="button" onClick={()=>moderate(asset,'rejected')}><XCircle size={15}/> REJEITAR</button></div>}
        </div>
      </article>)}</div>}
  </section>;
}
