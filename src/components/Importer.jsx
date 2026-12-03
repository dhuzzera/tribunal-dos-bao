import React from 'react';
import { Unzip, UnzipInflate, strFromU8 } from 'fflate';
import { Upload, FileArchive, CheckCircle2, AlertTriangle, LoaderCircle, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

const BATCH = 200;
const MAX_ARCHIVE = 2.5 * 1024 * 1024 * 1024;
const MAX_CHAT_TEXT = 200 * 1024 * 1024;
const clean = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'participante';
const sha = async (value) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))].map((b) => b.toString(16).padStart(2, '0')).join('');

function groupNameFromZip(fileName, internalName = '') {
  const base = fileName.replace(/\.zip$/i, '').replace(/^WhatsApp Chat\s*-\s*/i, '').trim();
  if (base && !/^chat$/i.test(base)) return base;
  return internalName.split('/').pop().replace(/(?:_chat)?\.txt$/i, '').replace(/^WhatsApp Chat\s*-\s*/i, '').trim() || 'Grupo importado';
}

async function readChatFromZip(file) {
  if (!file.stream) throw new Error('Este navegador não oferece leitura em fluxo. Atualize o Safari ou use outro navegador.');
  return new Promise(async (resolve, reject) => {
    let chatName = '', chunks = [], size = 0, found = false, settled = false;
    const finish = (error, value) => {
      if (settled) return;
      settled = true;
      error ? reject(error) : resolve(value);
    };
    const unzip = new Unzip((entry) => {
      const name = entry.name || '';
      const isText = /(?:^|\/)[^/]+\.txt$/i.test(name) && !name.split('/').pop().startsWith('._');
      if (!isText || found) { entry.terminate(); return; }
      found = true;
      chatName = name;
      entry.ondata = (error, data, final) => {
        if (error) { finish(error); return; }
        if (data?.length) {
          size += data.length;
          if (size > MAX_CHAT_TEXT) { entry.terminate(); finish(new Error('O TXT da conversa ultrapassou 200 MB.')); return; }
          chunks.push(data);
        }
        if (final) {
          const merged = new Uint8Array(size);
          let offset = 0;
          for (const chunk of chunks) { merged.set(chunk, offset); offset += chunk.length; }
          chunks = [];
          finish(null, { text: strFromU8(merged), chatName });
        }
      };
      entry.start();
    });
    unzip.register(UnzipInflate);
    try {
      const reader = file.stream().getReader();
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        unzip.push(part.value, false);
      }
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
    const end = matches[index + 1]?.index ?? text.length;
    const rawBody = text.slice(start, end).replace(/\r?\n$/, '');
    const [day, month, year] = match[1].split('/').map(Number);
    const [hour, minute, second] = match[2].split(':').map(Number);
    const iso = year + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0') + 'T' + String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0') + ':' + String(second).padStart(2, '0') + '-03:00';
    const sender = match[3].replace(/[\u200e\u200f\u202a-\u202e]/g, '').trim();
    const body = rawBody.replace(/^[\u200e\u200f\u202a-\u202e]+/, '').trimEnd();
    return { sender, body, sent_at: iso };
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
  const { data: existing, error: lookupError } = await supabase.from('chat_groups').select('id,name').ilike('name', name).limit(1);
  if (lookupError) throw lookupError;
  if (existing?.[0]) return existing[0];
  const { data, error } = await supabase.from('chat_groups').insert({ name, description: 'Grupo identificado automaticamente durante a importação do WhatsApp.' }).select('id,name').single();
  if (error) {
    const { data: retry, error: retryError } = await supabase.from('chat_groups').select('id,name').ilike('name', name).limit(1);
    if (retryError || !retry?.[0]) throw error;
    return retry[0];
  }
  return data;
}

export default function Importer({ onImported }) {
  const [files, setFiles] = React.useState([]);
  const [status, setStatus] = React.useState('');
  const [error, setError] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [progress, setProgress] = React.useState({ done: 0, total: 0, file: 0, files: 0 });
  const [previews, setPreviews] = React.useState([]);

  async function inspect(selected) {
    setError(''); setStatus('');
    const additions = [];
    try {
      for (const file of selected) {
        if (file.size > MAX_ARCHIVE) throw new Error(file.name + ': ultrapassa o limite de 2,5 GB.');
        const result = await readChatFromZip(file);
        const parsed = parseChat(result.text);
        if (!parsed.length) throw new Error(file.name + ': não reconheci mensagens no TXT. Confira o formato da exportação.');
        additions.push({
          id: file.name + '-' + file.size + '-' + file.lastModified, file,
          groupName: groupNameFromZip(file.name, result.chatName), count: parsed.length,
          senders: new Set(parsed.map((m) => m.sender)).size,
          first: parsed[0].sent_at, last: parsed.at(-1).sent_at,
        });
      }
      setFiles((current) => [...current.filter((item) => !additions.some((next) => next.id === item.id)), ...additions]);
      setPreviews((current) => [...current.filter((item) => !additions.some((next) => next.id === item.id)), ...additions]);
    } catch (e) { setError(e.message || 'Não foi possível ler os arquivos selecionados.'); }
  }

  async function importAll() {
    if (!files.length || busy) return;
    setBusy(true); setError(''); setStatus('Preparando importação…');
    const summary = [];
    try {
      for (let fileIndex = 0; fileIndex < files.length; fileIndex += 1) {
        const item = files[fileIndex];
        setStatus('Lendo ' + item.groupName + '…');
        setProgress({ done: 0, total: item.count, file: fileIndex + 1, files: files.length });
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
            const isSystem = message.sender === group.name;
            const memberId = isSystem ? null : memberMap.get(message.sender) ?? null;
            if (memberId) counts.set(memberId, (counts.get(memberId) ?? 0) + 1);
            const sourceKey = await sha(group.id + '\u001f' + (i + offset) + '\u001f' + message.sent_at + '\u001f' + message.sender + '\u001f' + message.body);
            return {
              group_id: group.id, member_id: memberId, source_message_key: sourceKey,
              sender_name_original: message.sender, body: message.body,
              message_type: classify(message.body, isSystem), sent_at: message.sent_at,
              metadata: { imported_from: item.file.name, imported_group_name: item.groupName },
            };
          }));
          const { error: insertError } = await supabase.from('messages').upsert(rows, { onConflict: 'group_id,source_message_key', ignoreDuplicates: true });
          if (insertError) throw insertError;
          const done = Math.min(i + BATCH, parsed.length);
          setProgress({ done, total: parsed.length, file: fileIndex + 1, files: files.length });
          setStatus(group.name + ': ' + done.toLocaleString('pt-BR') + ' / ' + parsed.length.toLocaleString('pt-BR') + ' mensagens');
        }
        const membershipRows = [...counts.entries()].map(([member_id, message_count]) => ({ group_id: group.id, member_id, message_count }));
        for (let i = 0; i < membershipRows.length; i += 100) {
          const { error: groupMemberError } = await supabase.from('group_members').upsert(membershipRows.slice(i, i + 100), { onConflict: 'group_id,member_id' });
          if (groupMemberError) throw groupMemberError;
        }
        const { error: groupError } = await supabase.from('chat_groups').update({ imported_at: new Date().toISOString(), source_file_name: item.file.name }).eq('id', group.id);
        if (groupError) throw groupError;
        summary.push(group.name + ': ' + parsed.length.toLocaleString('pt-BR') + ' mensagens');
      }
      setStatus('Importação concluída: ' + summary.join(' · '));
      setFiles([]); setPreviews([]);
      onImported?.();
    } catch (e) { setError(e.message || 'Falha durante a importação. Os grupos concluídos antes do erro foram preservados.'); }
    finally { setBusy(false); }
  }

  const totalMessages = previews.reduce((sum, item) => sum + item.count, 0);
  const totalBytes = files.reduce((sum, item) => sum + item.file.size, 0);

  return <section className="import-panel">
    <div className="import-heading"><div><div className="eyebrow">03 / CARGA DO ACERVO</div><h2>Central de importação</h2><p>Selecione uma ou várias exportações ZIP. O nome do arquivo identifica automaticamente o grupo; grupos novos são cadastrados durante a importação.</p></div><Upload size={22} /></div>
    <div className="import-general-drop">
      <label className="file-picker"><FileArchive size={16}/> SELECIONAR ZIP(S) DO WHATSAPP<input type="file" accept=".zip,application/zip" multiple disabled={busy} onChange={(event) => { if (event.target.files?.length) inspect([...event.target.files]); event.target.value = ''; }}/></label>
      <p>Até 2,5 GB por ZIP. O arquivo é lido em fluxo e apenas o TXT da conversa é extraído para evitar carregar o pacote inteiro na memória.</p>
    </div>
    {previews.length > 0 && <div className="import-general-list">
      <div className="import-general-summary"><strong>{previews.length} grupo(s) identificado(s)</strong><span>{totalMessages.toLocaleString('pt-BR')} mensagens · {(totalBytes / (1024 ** 3)).toFixed(2)} GB selecionados</span></div>
      {previews.map((item) => <article className="import-general-item" key={item.id}><FileArchive size={18}/><div><strong>{item.groupName}</strong><small>{item.file.name} · {(item.file.size / (1024 ** 2)).toFixed(1)} MB</small><small>{item.count.toLocaleString('pt-BR')} mensagens · {item.senders} remetentes · {new Date(item.first).toLocaleDateString('pt-BR')} a {new Date(item.last).toLocaleDateString('pt-BR')}</small></div><button type="button" disabled={busy} aria-label={'Remover ' + item.file.name} onClick={() => { setFiles((current) => current.filter((entry) => entry.id !== item.id)); setPreviews((current) => current.filter((entry) => entry.id !== item.id)); }}><X size={16}/></button></article>)}
      <button type="button" className="import-submit" disabled={busy || !files.length} onClick={importAll}>{busy ? <LoaderCircle className="spin" size={15}/> : <Upload size={15}/>} {busy ? 'IMPORTANDO ACERVO…' : 'IMPORTAR TODOS OS GRUPOS'}</button>
    </div>}
    {busy && <div className="import-progress"><div><span>{progress.file}/{progress.files} · {status}</span><b>{progress.total ? Math.round(progress.done / progress.total * 100) : 0}%</b></div><progress max={progress.total || 1} value={progress.done}/></div>}
    {status && !busy && <p className="import-success"><CheckCircle2 size={16}/>{status}</p>}
    {error && <p className="import-error"><AlertTriangle size={16}/>{error}</p>}
    <p className="import-general-note">Importação atual: mensagens e participantes. As mídias permanecem no ZIP e ainda não são enviadas para a galeria por esta etapa.</p>
  </section>;
}
