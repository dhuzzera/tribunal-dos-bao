import React from 'react';
import { unzipSync, strFromU8 } from 'fflate';
import { Upload, FileArchive, CheckCircle2, AlertTriangle, LoaderCircle, Clock3, Users, MessageSquare, Gauge } from 'lucide-react';
import { supabase } from '../lib/supabase';

const GROUPS = [
  { id: 'c5afcd41-8c55-41c1-b546-a9923333f775', name: 'Os Bão - Família' },
  { id: '1f2a3915-7079-4def-96b2-80d7f92e64e7', name: 'Os Bão - Ala Solteira' },
];
const BATCH = 200;
const clean = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'participante';
const sha = async (value) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return 'Calculando...';
  const value = Math.ceil(seconds);
  if (value < 60) return `${value}s`;
  return `${Math.floor(value / 60)}m ${value % 60}s`;
};
const formatNumber = (value) => Number(value || 0).toLocaleString('pt-BR');

function parseChat(text) {
  const marker = /(?:^|\r?\n)[\u200e\u200f\u202a-\u202e]*\[(\d{2}\/\d{2}\/\d{4}), (\d{2}:\d{2}:\d{2})\] ([^:\r\n]+): /g;
  const matches = [...text.matchAll(marker)];
  return matches.map((match, index) => {
    const start = match.index + match[0].lastIndexOf('] ') + 2;
    const end = matches[index + 1]?.index ?? text.length;
    const rawBody = text.slice(start, end).replace(/\r?\n$/, '');
    const [day, month, year] = match[1].split('/').map(Number);
    const [hour, minute, second] = match[2].split(':').map(Number);
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}-03:00`;
    const sender = match[3].replace(/[\u200e\u200f\u202a-\u202e]/g, '').trim();
    const body = rawBody.replace(/^[\u200e\u200f\u202a-\u202e]+/, '').trimEnd();
    return { sender, body, sent_at: iso };
  }).filter((m) => m.sender && m.body);
}
function classify(body, isSystem) {
  if (isSystem) return 'system';
  if (/imagem ocultada/i.test(body)) return 'image';
  if (/vídeo omitido/i.test(body)) return 'video';
  if (/áudio ocultado|áudio omitido|mensagem de voz/i.test(body)) return 'audio';
  if (/documento ocultado|documento omitido/i.test(body)) return 'document';
  if (/figurinha omitida/i.test(body)) return 'sticker';
  return 'text';
}

export default function Importer({ onImported }) {
  const [files, setFiles] = React.useState({});
  const [status, setStatus] = React.useState('');
  const [error, setError] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [progress, setProgress] = React.useState({
    done: 0, total: 0, stage: '', messagesDone: 0, messagesTotal: 0,
    membersDone: 0, membersTotal: 0, membershipsDone: 0, membershipsTotal: 0,
    startedAt: null, elapsed: 0,
  });
  const [preview, setPreview] = React.useState({});
  const startedAtRef = React.useRef(null);
  const STORAGE_KEY = 'tribunal-import-state-v1';

  // Recupera o último estado visível e a posição da página após uma atualização.
  React.useEffect(() => {
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) || 'null');
      if (saved?.progress) {
        setProgress(saved.progress);
        setStatus(saved.wasBusy
          ? 'A página foi atualizada durante a importação. Selecione novamente o mesmo ZIP e inicie a importação; as mensagens já gravadas não serão duplicadas.'
          : (saved.status || 'Estado anterior restaurado.'));
      }
      const scrollY = Number(window.sessionStorage.getItem('tribunal-scroll-y') || 0);
      window.requestAnimationFrame(() => window.scrollTo(0, scrollY));
    } catch (storageError) {
      console.warn('Não foi possível recuperar o estado da importação.', storageError);
    }

    let scrollTimer;
    const saveScroll = () => {
      window.sessionStorage.setItem('tribunal-scroll-y', String(window.scrollY));
    };
    window.addEventListener('scroll', saveScroll, { passive: true });
    window.addEventListener('pagehide', saveScroll);
    return () => {
      window.removeEventListener('scroll', saveScroll);
      window.removeEventListener('pagehide', saveScroll);
      window.clearTimeout(scrollTimer);
    };
  }, []);

  React.useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ progress, status, wasBusy: busy }));
    } catch (storageError) {
      // A importação continua mesmo se o navegador bloquear o armazenamento local.
      console.warn('Não foi possível salvar o estado da importação.', storageError);
    }
  }, [progress, status, busy]);

  React.useEffect(() => {
    if (!busy) return undefined;
    const timer = window.setInterval(() => {
      if (startedAtRef.current) {
        setProgress((current) => ({ ...current, elapsed: Math.floor((Date.now() - startedAtRef.current) / 1000) }));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [busy]);

  async function inspect(group, file) {
    setError(''); setStatus('');
    try {
      const archive = unzipSync(new Uint8Array(await file.arrayBuffer()));
      const chatName = Object.keys(archive).find((name) => name.endsWith('_chat.txt'));
      if (!chatName) throw new Error('Não encontrei o arquivo _chat.txt dentro deste ZIP.');
      const parsed = parseChat(strFromU8(archive[chatName]));
      if (!parsed.length) throw new Error('Nenhuma mensagem reconhecida neste arquivo.');
      setFiles((old) => ({ ...old, [group.id]: file }));
      setPreview((old) => ({ ...old, [group.id]: { count: parsed.length, senders: new Set(parsed.map((m) => m.sender)).size, first: parsed[0].sent_at, last: parsed.at(-1).sent_at } }));
    } catch (e) { setError(`${group.name}: ${e.message}`); }
  }

  async function importGroup(group) {
    const file = files[group.id];
    if (!file) return;
    startedAtRef.current = Date.now();
    setBusy(true);
    setError('');
    setStatus('Preparando arquivo ZIP...');
    setProgress({
      done: 0, total: 0, stage: 'Preparando arquivo ZIP', messagesDone: 0, messagesTotal: 0,
      membersDone: 0, membersTotal: 0, membershipsDone: 0, membershipsTotal: 0,
      startedAt: startedAtRef.current, elapsed: 0,
    });

    try {
      // A leitura e descompactação são etapas de preparação; não contam como 100% do trabalho.
      const archive = unzipSync(new Uint8Array(await file.arrayBuffer()));
      const chatName = Object.keys(archive).find((name) => name.endsWith('_chat.txt'));
      if (!chatName) throw new Error('Não encontrei o arquivo _chat.txt dentro deste ZIP.');
      const parsed = parseChat(strFromU8(archive[chatName]));
      if (!parsed.length) throw new Error('Nenhuma mensagem reconhecida neste arquivo.');

      const people = [...new Set(parsed.map((m) => m.sender).filter((name) => name !== group.name))];
      const membershipTotal = people.length;
      let total = parsed.length + people.length + membershipTotal;
      let done = 0;
      const updateProgress = (stage, patch = {}) => {
        const elapsed = Math.max(1, (Date.now() - startedAtRef.current) / 1000);
        setProgress((current) => ({
          ...current, ...patch, done, total, stage,
          elapsed: Math.floor(elapsed),
        }));
        setStatus(stage);
      };

      updateProgress('Preparando participantes', {
        messagesTotal: parsed.length, membersTotal: people.length, membershipsTotal: membershipTotal,
      });

      const memberRows = await Promise.all(people.map(async (name) => ({
        display_name: name, slug: `${clean(name)}-${(await sha(name)).slice(0, 8)}`, is_active: true,
      })));
      const memberMap = new Map();
      for (let i = 0; i < memberRows.length; i += 100) {
        const batch = memberRows.slice(i, i + 100);
        const { data, error: memberError } = await supabase.from('members')
          .upsert(batch, { onConflict: 'slug' }).select('id,display_name');
        if (memberError) throw memberError;
        (data ?? []).forEach((m) => memberMap.set(m.display_name, m.id));
        done += batch.length;
        updateProgress(`Cadastrando participantes: ${formatNumber(done)} / ${formatNumber(total)} etapas`, {
          membersDone: Math.min(i + batch.length, memberRows.length),
        });
      }

      const counts = new Map();
      for (let i = 0; i < parsed.length; i += BATCH) {
        const slice = parsed.slice(i, i + BATCH);
        const rows = await Promise.all(slice.map(async (m, offset) => {
          const isSystem = m.sender === group.name;
          const memberId = isSystem ? null : memberMap.get(m.sender) ?? null;
          if (memberId) counts.set(memberId, (counts.get(memberId) ?? 0) + 1);
          const sourceKey = await sha(`${group.id}\u001f${i + offset}\u001f${m.sent_at}\u001f${m.sender}\u001f${m.body}`);
          return {
            group_id: group.id, member_id: memberId, source_message_key: sourceKey,
            sender_name_original: m.sender, body: m.body, message_type: classify(m.body, isSystem),
            sent_at: m.sent_at, metadata: { imported_from: file.name },
          };
        }));
        const { error: insertError } = await supabase.from('messages')
          .upsert(rows, { onConflict: 'group_id,source_message_key', ignoreDuplicates: true });
        if (insertError) throw insertError;
        done += slice.length;
        const messagesDone = Math.min(i + slice.length, parsed.length);
        updateProgress(`Importando mensagens: ${formatNumber(messagesDone)} / ${formatNumber(parsed.length)}`, { messagesDone });
      }

      const membershipRows = [...counts.entries()].map(([member_id, message_count]) => ({
        group_id: group.id, member_id, message_count,
      }));
      // Atualiza o total para refletir apenas participantes efetivamente vinculados.
      const adjustedTotal = parsed.length + people.length + membershipRows.length;
      total = adjustedTotal;
      setProgress((current) => ({ ...current, total: adjustedTotal, membershipsTotal: membershipRows.length }));
      for (let i = 0; i < membershipRows.length; i += 100) {
        const batch = membershipRows.slice(i, i + 100);
        const { error: groupMemberError } = await supabase.from('group_members')
          .upsert(batch, { onConflict: 'group_id,member_id' });
        if (groupMemberError) throw groupMemberError;
        done += batch.length;
        updateProgress(`Vinculando participantes ao grupo: ${formatNumber(Math.min(i + batch.length, membershipRows.length))} / ${formatNumber(membershipRows.length)}`, {
          membershipsDone: Math.min(i + batch.length, membershipRows.length),
          total: adjustedTotal,
        });
      }

      updateProgress('Finalizando e conferindo o grupo...');
      const { error: groupError } = await supabase.from('chat_groups')
        .update({ imported_at: new Date().toISOString(), source_file_name: file.name }).eq('id', group.id);
      if (groupError) throw groupError;

      done = adjustedTotal;
      setProgress((current) => ({ ...current, done, total: adjustedTotal, stage: 'Importação concluída', elapsed: Math.floor((Date.now() - startedAtRef.current) / 1000) }));
      setStatus(`${group.name}: importação concluída (${formatNumber(parsed.length)} mensagens lidas).`);
      onImported?.();
    } catch (e) {
      setError(e.message || 'Falha durante a importação.');
    } finally {
      setBusy(false);
      startedAtRef.current = null;
    }
  }

  const percent = progress.total > 0
    ? Math.min(busy ? 99 : 100, Math.floor((progress.done / progress.total) * 100))
    : 0;
  const completedUnitsPerSecond = progress.elapsed > 0 ? progress.done / progress.elapsed : 0;
  const remainingSeconds = completedUnitsPerSecond > 0
    ? (progress.total - progress.done) / completedUnitsPerSecond : null;

  return <section className="import-panel">
    <div className="import-heading"><div><div className="eyebrow">03 / CARGA DO ACERVO</div><h2>Importar conversas do WhatsApp</h2><p>Selecione os ZIPs originais exportados pelo WhatsApp. A importação é feita em lotes e pode ser repetida sem duplicar mensagens.</p></div><Upload size={22} /></div>
    <div className="import-grid">{GROUPS.map((group) => <article className="import-card" key={group.id}>
      <FileArchive size={22} /><h3>{group.name}</h3>
      <label className="file-picker">Selecionar arquivo ZIP<input type="file" accept=".zip,application/zip" disabled={busy} onChange={(e) => e.target.files?.[0] && inspect(group, e.target.files[0])} /></label>
      {preview[group.id] && <div className="import-preview"><CheckCircle2 size={15} /><span>{formatNumber(preview[group.id].count)} mensagens · {preview[group.id].senders} remetentes<br/><small>{new Date(preview[group.id].first).toLocaleDateString('pt-BR')} a {new Date(preview[group.id].last).toLocaleDateString('pt-BR')}</small></span></div>}
      <button type="button" className="import-submit" disabled={busy || !files[group.id]} onClick={() => importGroup(group)}>{busy ? <LoaderCircle className="spin" size={15}/> : <Upload size={15}/>} IMPORTAR ESTE GRUPO</button>
    </article>)}</div>

    {(busy || progress.total > 0) && <div className="import-live" aria-live="polite">
      <div className="import-live-heading">
        <div><span className="import-live-kicker"><i className={busy ? 'live-dot' : 'done-dot'}/>{busy ? 'ACOMPANHAMENTO AO VIVO' : 'RESUMO DA IMPORTAÇÃO'}</span><strong>{progress.stage || 'Preparando importação'}</strong></div>
        <b className="import-live-percent">{percent}%</b>
      </div>
      <div className="import-live-track"><span style={{ width: `${percent}%` }}/></div>
      <div className="import-live-stats">
        <span><MessageSquare size={14}/><b>{formatNumber(progress.messagesDone)}</b><small>/ {formatNumber(progress.messagesTotal)} mensagens</small></span>
        <span><Users size={14}/><b>{formatNumber(progress.membersDone)}</b><small>/ {formatNumber(progress.membersTotal)} participantes</small></span>
        <span><Gauge size={14}/><b>{formatNumber(progress.done)}</b><small>/ {formatNumber(progress.total)} etapas</small></span>
      </div>
      <div className="import-live-foot">
        <span><Clock3 size={13}/> Decorrido: {formatDuration(progress.elapsed)}</span>
        <span>Restante: {busy ? formatDuration(remainingSeconds) : 'Concluído'}</span>
      </div>
      {busy && <p className="import-live-note">A porcentagem é calculada pelo trabalho confirmado no banco. Ela não chega a 100% antes da finalização.</p>}
    </div>}
    {status && !busy && <p className="import-success"><CheckCircle2 size={16}/>{status}</p>}
    {error && <p className="import-error"><AlertTriangle size={16}/>{error}</p>}
  </section>;
}
