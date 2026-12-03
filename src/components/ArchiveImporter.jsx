import React from 'react';
import { Unzip, UnzipInflate } from 'fflate';
import * as tus from 'tus-js-client';
import { supabase } from '../lib/supabase';
import { optimizePhoto, sha256File, formatBytes } from '../lib/media-optimizer';
import { Archive, LoaderCircle, UploadCloud, CheckCircle2, AlertTriangle } from 'lucide-react';

const BUCKET = 'tribunal-gallery';
const MAX_ARCHIVE = 500 * 1024 * 1024;
const MAX_MEDIA = 250 * 1024 * 1024;
const MIME = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
  gif: 'image/gif', heic: 'image/heic', heif: 'image/heif',
  mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', '3gp': 'video/3gpp',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', ogg: 'audio/ogg', opus: 'audio/ogg',
  wav: 'audio/wav', amr: 'audio/amr', '3ga': 'audio/3gpp',
};

function extensionOf(name) {
  return name.split('.').pop()?.toLowerCase() || '';
}

function uploadResumable(blob, fileName, contentType, accessToken, onProgress) {
  const projectId = new URL(import.meta.env.VITE_SUPABASE_URL).hostname.split('.')[0];
  return new Promise((resolve, reject) => {
    const upload = new tus.Upload(blob, {
      endpoint: `https://${projectId}.storage.supabase.co/storage/v1/upload/resumable`,
      retryDelays: [0, 3000, 5000, 10000, 20000],
      headers: { authorization: `Bearer ${accessToken}`, 'x-upsert': 'false' },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      chunkSize: 6 * 1024 * 1024,
      metadata: {
        bucketName: BUCKET,
        objectName: fileName,
        contentType,
        cacheControl: '3600',
      },
      onError: reject,
      onProgress: (sent, total) => onProgress(total ? sent / total : 0),
      onSuccess: () => resolve(),
    });
    upload.findPreviousUploads().then((previous) => {
      if (previous.length) upload.resumeFromPreviousUpload(previous[0]);
      upload.start();
    }).catch(reject);
  });
}

export default function ArchiveImporter({ onImported }) {
  const [archive, setArchive] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [progress, setProgress] = React.useState({ current: 0, total: 0, name: '', percent: 0 });
  const [result, setResult] = React.useState(null);
  const [error, setError] = React.useState('');

  async function importArchive() {
    if (!archive || busy) return;
    setBusy(true);
    setError('');
    setResult(null);
    const report = { uploaded: 0, duplicates: 0, failed: [], ignored: 0 };
    try {
      if (archive.size > MAX_ARCHIVE) throw new Error('O ZIP ultrapassa o limite de 500 MB.');
      setProgress({ current: 0, total: 0, name: 'Lendo pacote ZIP…', percent: 0 });

      // The prepared package is ~233 MB. Extraction is local in the browser; no archive is sent to a server.
      const { unzipSync } = await import('fflate');
      const extracted = unzipSync(new Uint8Array(await archive.arrayBuffer()));
      const manifestEntry = Object.entries(extracted).find(([name]) => name.toLowerCase().endsWith('manifest.json'));
      if (!manifestEntry) throw new Error('Manifesto não encontrado. Selecione o ZIP consolidado do Tribunal.');
      const manifest = JSON.parse(new TextDecoder().decode(manifestEntry[1]));
      if (!Array.isArray(manifest.items)) throw new Error('Manifesto inválido: lista de arquivos ausente.');

      const mediaItems = manifest.items.filter((item) => item.path?.startsWith('ACERVO/'));
      const { data: members, error: membersError } = await supabase.from('members').select('id,display_name');
      if (membersError) throw membersError;
      const { data: aliases, error: aliasesError } = await supabase.from('member_aliases').select('member_id,alias');
      if (aliasesError) throw aliasesError;
      const { data: groups, error: groupsError } = await supabase.from('chat_groups').select('id,name');
      if (groupsError) throw groupsError;
      const memberByName = new Map();
      (members || []).forEach((member) => memberByName.set(member.display_name.trim().toLocaleLowerCase('pt-BR'), member.id));
      (aliases || []).forEach((alias) => memberByName.set(alias.alias.trim().toLocaleLowerCase('pt-BR'), alias.member_id));
      const groupByName = new Map((groups || []).map((group) => [group.name.trim().toLocaleLowerCase('pt-BR'), group.id]));
      if (!mediaItems.length) throw new Error('Não encontrei arquivos na pasta ACERVO/.');
      const { data: authData, error: authError } = await supabase.auth.getSession();
      if (authError || !authData.session?.access_token) throw new Error('Sua sessão expirou. Entre novamente no Tribunal.');
      const userId = authData.session.user.id;
      const accessToken = authData.session.access_token;
      setProgress({ current: 0, total: mediaItems.length, name: 'Preparando importação…', percent: 0 });

      for (let index = 0; index < mediaItems.length; index += 1) {
        const item = mediaItems[index];
        const entry = extracted[item.path];
        setProgress({ current: index + 1, total: mediaItems.length, name: item.path.split('/').pop(), percent: 0 });
        if (!entry) { report.failed.push(item.path + ': arquivo ausente no ZIP'); continue; }
        if (item.bytes > MAX_MEDIA) { report.failed.push(item.path + ': ultrapassa 250 MB'); continue; }

        const { data: duplicate, error: duplicateError } = await supabase
          .from('gallery_assets').select('id').eq('content_sha256', item.sha256).limit(1);
        if (duplicateError) throw duplicateError;
        if (duplicate?.length) { report.duplicates += 1; continue; }

        const ext = extensionOf(item.path);
        const mediaKind = ['image','video','audio','sticker'].includes(item.kind) ? item.kind : 'image';
        const original = new File([entry], item.path.split('/').pop(), { type: MIME[ext] || item.mime_type || 'application/octet-stream' });
        const senderName = item.sender_name || item.sender || item.author || null;
        const senderMemberId = senderName ? memberByName.get(senderName.trim().toLocaleLowerCase('pt-BR')) || null : null;
        const groupName = item.group_name || item.group || null;
        const resolvedGroupId = item.group_id || (groupName ? groupByName.get(groupName.trim().toLocaleLowerCase('pt-BR')) : null) || null;
        if (await sha256File(original) !== item.sha256) {
          report.failed.push(original.name + ': falha na verificação de integridade');
          continue;
        }

        let optimized = mediaKind === 'image'
          ? await optimizePhoto(original)
          : { main: original, thumbnail: null, contentType: original.type, extension: ext, width: null, height: null };
        const id = crypto.randomUUID();
        const storagePath = `gallery/${id}.${optimized.extension || ext}`;
        try {
          await uploadResumable(optimized.main, storagePath, optimized.contentType || original.type, accessToken,
            (fraction) => setProgress({ current: index + 1, total: mediaItems.length, name: original.name, percent: Math.round(fraction * 100) }));

          let thumbnailPath = null;
          if (optimized.thumbnail) {
            thumbnailPath = `thumbnails/${id}.webp`;
            const { error: thumbError } = await supabase.storage.from(BUCKET).upload(thumbnailPath, optimized.thumbnail, {
              contentType: 'image/webp', upsert: false,
            });
            if (thumbError) throw thumbError;
          }

          const { error: insertError } = await supabase.from('gallery_assets').insert({
            id, uploaded_by: userId, sender_member_id: senderMemberId, group_id: resolvedGroupId,
            storage_path: storagePath, thumbnail_path: thumbnailPath,
            original_filename: original.name, media_kind: mediaKind,
            mime_type: optimized.contentType || original.type, file_size_bytes: optimized.main.size,
            width: optimized.width, height: optimized.height, status: 'approved', approved_at: new Date().toISOString(),
            approved_by: userId, content_sha256: item.sha256,
            metadata: {
              source: 'zip_batch_import', archive_name: archive.name, original_bytes: original.size,
              optimized_bytes: optimized.main.size, optimization_skipped: Boolean(optimized.optimizationSkipped),
              sender_name: senderName, group_name: groupName, collection: mediaKind === 'sticker' ? 'stickers' : 'evidence',
            },
          });
          if (insertError) throw insertError;
          report.uploaded += 1;
        } catch (uploadError) {
          await supabase.storage.from(BUCKET).remove([storagePath, `thumbnails/${id}.webp`]);
          report.failed.push(original.name + ': ' + (uploadError.message || 'falha no upload'));
        }
      }
      report.ignored = Object.keys(extracted).filter((name) => name.startsWith('CAPAS_DOSSÊ/')).length;
      setResult(report);
      if (report.uploaded) onImported?.();
    } catch (e) {
      setError(e.message || 'Não foi possível importar o ZIP.');
    } finally {
      setBusy(false);
      setProgress((value) => ({ ...value, percent: 100 }));
    }
  }

  return <section className="gallery-batch-import">
    <div className="gallery-upload-head"><Archive size={22}/><div><strong>Importação em lote — arquivo oficial</strong><small>Somente administradores · fotos, vídeos e áudios vão para provas; figurinhas ficam em acervo separado · autoria automática</small></div></div>
    <p>Selecione o pacote consolidado do Tribunal. O sistema confere o manifesto e o SHA-256, ignora duplicados, identifica o remetente pelo nome/alias, separa figurinhas e publica automaticamente imagens, vídeos e áudios. As 15 capas ficam preservadas no pacote e não são publicadas como fotos da galeria.</p>
    <input type="file" accept=".zip,application/zip" disabled={busy} onChange={(event) => { setArchive(event.target.files?.[0] || null); setResult(null); setError(''); }}/>
    {archive && <small className="gallery-batch-file">{archive.name} · {formatBytes(archive.size)}</small>}
    <button className="import-submit" type="button" disabled={!archive || busy} onClick={importArchive}>
      {busy ? <LoaderCircle className="spin" size={15}/> : <UploadCloud size={15}/>}
      {busy ? 'IMPORTANDO ARQUIVO…' : 'INICIAR IMPORTAÇÃO DO ZIP'}
    </button>
    {busy && <div className="gallery-batch-progress"><div><strong>{progress.current}/{progress.total || '—'}</strong><span>{progress.name}</span><b>{progress.percent}%</b></div><progress max="100" value={progress.percent}/></div>}
    {error && <p className="import-error"><AlertTriangle size={16}/>{error}</p>}
    {result && <div className="gallery-batch-result"><strong><CheckCircle2 size={17}/> Importação finalizada</strong><span>{result.uploaded} publicados automaticamente</span><span>{result.duplicates} duplicados ignorados</span>{result.failed.length > 0 && <details><summary>{result.failed.length} arquivo(s) com falha</summary>{result.failed.map((item) => <small key={item}>{item}</small>)}</details>}<p>Autoria vinculada quando o remetente foi reconhecido. Itens sem correspondência ficam sem participante associado para revisão posterior.</p></div>}
  </section>;
}
