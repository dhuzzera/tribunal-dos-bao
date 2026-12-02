import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  Scale, Search, Shield, Users, MessageSquare, Trophy, FolderOpen, Images,
  Gavel, ArrowUpRight, LockKeyhole, LogOut, LoaderCircle, RefreshCw
} from 'lucide-react';
import { supabase, supabaseConfigError } from './lib/supabase';
import Importer from './components/Importer';
import Gallery from './components/Gallery';
import './styles.css';

const ADMIN_EMAIL = 'du1000bauer@gmail.com';

const number = (value) => new Intl.NumberFormat('pt-BR').format(value ?? 0);

function Dashboard({ onSignOut, email, isAdmin }) {
  const [activeArea, setActiveArea] = React.useState('inicio');
  const [data, setData] = React.useState({
    groups: [],
    dossiers: [],
    rankings: [],
    stats: { messages: 0, groups: 0, members: 0, dossiers: 0 },
  });
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [dataError, setDataError] = React.useState('');
  const [selectedDossier, setSelectedDossier] = React.useState(null);
  const [profileData, setProfileData] = React.useState({ evidence: [], messages: [], stats: { totalMessages: 0, firstMessageAt: null, lastMessageAt: null } });
  const [profileLoading, setProfileLoading] = React.useState(false);
  const [profileError, setProfileError] = React.useState('');
  const [dossierSearch, setDossierSearch] = React.useState('');
  const [profileTab, setProfileTab] = React.useState('evidencias');

  async function loadDashboard({ silent = false } = {}) {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setDataError('');

    try {
      const [groupsResult, messagesResult, membersResult, dossiersCountResult, dossiersListResult, galleryPeopleResult, rankingsResult] = await Promise.all([
        supabase.from('chat_groups')
          .select('id,name,description,source_file_name,imported_at')
          .order('name'),
        supabase.from('messages').select('id', { count: 'exact', head: true }),
        supabase.from('members').select('id', { count: 'exact', head: true }),
        supabase.from('dossiers').select('id', { count: 'exact', head: true }),
        supabase.from('dossiers').select('id,member_id,title,summary,verdict,score,is_published,members(display_name,bio,avatar_url)').order('title'),
        supabase.from('gallery_asset_people').select('member_id,asset_id').eq('status','approved'),
        supabase.from('ranking_categories').select('id,name,slug,description,scoring_label,ranking_entries(position,score,note,members(display_name))').order('name'),
      ]);

      const failed = [groupsResult, messagesResult, membersResult, dossiersCountResult, dossiersListResult, rankingsResult, galleryPeopleResult]
        .find((result) => result.error);
      if (failed?.error) throw failed.error;

      const groups = await Promise.all((groupsResult.data ?? []).map(async (group) => {
        const { count, error } = await supabase
          .from('messages')
          .select('id', { count: 'exact', head: true })
          .eq('group_id', group.id);
        if (error) throw error;
        return { ...group, messageCount: count ?? 0 };
      }));

      const galleryLinks = galleryPeopleResult.data ?? [];
      const galleryAssetIds = [...new Set(galleryLinks.map((link) => link.asset_id))];
      const dossierCovers = new Map();
      if (galleryAssetIds.length) {
        const { data: galleryAssets, error: galleryAssetsError } = await supabase
          .from('gallery_assets')
          .select('id,storage_path,media_kind,created_at')
          .in('id', galleryAssetIds)
          .eq('status', 'approved')
          .eq('media_kind', 'image')
          .order('created_at', { ascending: false });
        if (galleryAssetsError) throw galleryAssetsError;
        const assetsById = new Map((galleryAssets ?? []).map((asset) => [asset.id, asset]));
        const signedByPath = new Map();
        await Promise.all((galleryAssets ?? []).map(async (asset) => {
          const { data, error } = await supabase.storage.from('tribunal-gallery').createSignedUrl(asset.storage_path, 3600);
          if (!error && data?.signedUrl) signedByPath.set(asset.storage_path, data.signedUrl);
        }));
        const membersByAsset = new Map();
        galleryLinks.forEach((link) => {
          if (!membersByAsset.has(link.asset_id)) membersByAsset.set(link.asset_id, []);
          membersByAsset.get(link.asset_id).push(link.member_id);
        });
        (galleryAssets ?? []).forEach((asset) => {
          const url = signedByPath.get(asset.storage_path);
          if (!url) return;
          (membersByAsset.get(asset.id) ?? []).forEach((memberId) => {
            if (!dossierCovers.has(memberId)) dossierCovers.set(memberId, url);
          });
        });
      }
      setData({
        groups,
        dossiers: (dossiersListResult.data ?? []).map((dossier) => ({
          ...dossier,
          coverUrl: dossierCovers.get(dossier.member_id) || dossier.members?.avatar_url || null,
        })),
        rankings: (rankingsResult.data ?? []).map((category) => ({ ...category, entries: [...(category.ranking_entries ?? [])].sort((a, b) => a.position - b.position) })),
        stats: {
          messages: messagesResult.count ?? 0,
          groups: groups.length,
          members: membersResult.count ?? 0,
          dossiers: dossiersCountResult.count ?? 0,
        },
      });
    } catch (error) {
      setDataError(error?.message || 'Não foi possível carregar os dados do acervo.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  async function openDossier(dossier) {
    setSelectedDossier(dossier); setProfileLoading(true); setProfileError(''); setProfileData({ evidence: [], messages: [], stats: { totalMessages: 0, firstMessageAt: null, lastMessageAt: null } });
    try {
      const [evidenceResult, messagesResult, countResult, firstResult, lastResult] = await Promise.all([
        supabase.from('dossier_evidence').select('id,quote,commentary,display_order,created_at,messages(id,body,sender_name_original,sent_at,message_type,chat_groups(name))').eq('dossier_id', dossier.id).order('display_order', { ascending: true }),
        supabase.from('messages').select('id,body,sender_name_original,sent_at,message_type,chat_groups(name)').eq('member_id', dossier.member_id).order('sent_at', { ascending: false }).limit(50),
        supabase.from('messages').select('id', { count: 'exact', head: true }).eq('member_id', dossier.member_id),
        supabase.from('messages').select('sent_at').eq('member_id', dossier.member_id).order('sent_at', { ascending: true }).limit(1),
        supabase.from('messages').select('sent_at').eq('member_id', dossier.member_id).order('sent_at', { ascending: false }).limit(1),
      ]);
      const failed = [evidenceResult, messagesResult, countResult, firstResult, lastResult].find((result) => result.error);
      if (failed?.error) throw failed.error;
      setProfileData({
        evidence: evidenceResult.data || [],
        messages: messagesResult.data || [],
        stats: {
          totalMessages: countResult.count || 0,
          firstMessageAt: firstResult.data?.[0]?.sent_at || null,
          lastMessageAt: lastResult.data?.[0]?.sent_at || null,
        },
      });
    } catch (error) { setProfileError(error?.message || 'Não foi possível carregar o histórico deste participante.'); }
    finally { setProfileLoading(false); }
  }
  React.useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#inicio">
          <span className="brand-mark"><Scale size={22} /></span>
          <span><b>TRIBUNAL</b><small>DOS BÃO · DESDE SEMPRE</small></span>
        </a>
        <div className="side-label">NAVEGAÇÃO</div>
        <nav>
          <button className={activeArea === 'inicio' ? 'active' : ''} onClick={() => setActiveArea('inicio')}><FolderOpen size={17} /> Visão geral</button>
          <button className={activeArea === 'grupos' ? 'active' : ''} onClick={() => setActiveArea('grupos')}><Users size={17} /> Grupos</button>
          <button className={activeArea === 'dossies' ? 'active' : ''} onClick={() => setActiveArea('dossies')}><FolderOpen size={17} /> Dossiês</button>
          <button className={activeArea === 'galeria' ? 'active' : ''} onClick={() => setActiveArea('galeria')}><Images size={17} /> Galeria</button>
          <button className={activeArea === 'ranking' ? 'active' : ''} onClick={() => setActiveArea('ranking')}><Trophy size={17} /> Rankings</button>
          {isAdmin && <button className={activeArea === 'importacao' ? 'active' : ''} onClick={() => setActiveArea('importacao')}><MessageSquare size={17} /> Importação</button>}
          <button className={activeArea === 'regras' ? 'active' : ''} onClick={() => setActiveArea('regras')}><Shield size={17} /> Regras do arquivo</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="seal"><Gavel size={19} /><span>JUSTIÇA<br />SEJA FEITA</span></div>
          <p>Um arquivo feito pelos Bão, para os Bão.</p>
          <small>EDIÇÃO 2026 · VERSÃO 1.1</small>
        </div>
      </aside>

      <main id="inicio" className="main-content">
        <header className="topbar">
          <div className="breadcrumb">TRIBUNAL DOS BÃO <span>/</span> {({inicio:'VISÃO GERAL',grupos:'GRUPOS',dossies:'DOSSIÊS',galeria:'GALERIA',ranking:'RANKINGS',importacao:'IMPORTAÇÃO',regras:'REGRAS'})[activeArea]}</div>
          <div className="admin-session">
            <span>{isAdmin ? `ADMIN · ${email}` : `CONSULTA · ${email}`}</span>
            <button type="button" onClick={onSignOut} aria-label="Sair"><LogOut size={15} /> SAIR</button>
          </div>
        </header>

        {activeArea === 'inicio' && <>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span /> DOCUMENTO OFICIAL Nº 001/2026</div>
            <h1>A verdade sempre<br /><em>aparece no grupo.</em></h1>
            <p>Bem-vindo ao Tribunal dos Bão. Aqui, as histórias são registradas, as provas são preservadas e ninguém está acima da zoeira.</p>
            <button className="hero-link" type="button" onClick={() => setActiveArea('grupos')}>EXPLORAR OS ARQUIVOS <ArrowUpRight size={16} /></button>
          </div>
          <div className="hero-stamp">
            <div className="stamp-ring">
              <Scale size={46} /><span>TRIBUNAL<br />DOS BÃO</span><small>INSTITUÍDO EM 2026</small>
            </div>
          </div>
        </section>

        {dataError && (
          <div className="data-alert" role="alert">
            <strong>Falha ao consultar o acervo.</strong>
            <span>{dataError}</span>
            <button type="button" onClick={() => loadDashboard({ silent: true })}>TENTAR NOVAMENTE</button>
          </div>
        )}

        <section className="stats">
          <article>
            <span className="stat-icon"><MessageSquare size={18} /></span>
            <div><small>MENSAGENS NO ACERVO</small><strong>{loading ? '—' : number(data.stats.messages)}</strong><label>Mensagens efetivamente importadas</label></div>
          </article>
          <article>
            <span className="stat-icon"><Users size={18} /></span>
            <div><small>GRUPOS ARQUIVADOS</small><strong>{loading ? '—' : number(data.stats.groups)}</strong><label>Grupos cadastrados no banco</label></div>
          </article>
          <article>
            <span className="stat-icon"><FolderOpen size={18} /></span>
            <div><small>DOSSIÊS INDIVIDUAIS</small><strong>{loading ? '—' : number(data.stats.dossiers)}</strong><label>{number(data.stats.members)} participantes cadastrados</label></div>
          </article>
        </section>

        </>}
        {activeArea === 'grupos' && <section id="arquivos" className="section area-page">
          <div className="section-heading">
            <div><div className="eyebrow">01 / ACERVO DIGITAL</div><h2>Os arquivos do caso</h2></div>
            <button className="search-button" type="button" onClick={() => loadDashboard({ silent: true })} disabled={refreshing}>
              {refreshing ? <LoaderCircle className="spin" size={16} /> : <RefreshCw size={16} />}
              {refreshing ? 'ATUALIZANDO' : 'ATUALIZAR ACERVO'}
            </button>
          </div>

          {loading ? (
            <div className="empty-state"><LoaderCircle className="spin" size={20} /> CONSULTANDO OS ARQUIVOS...</div>
          ) : data.groups.length === 0 ? (
            <div className="empty-state">Nenhum grupo cadastrado no banco de dados.</div>
          ) : (
            <div className="group-grid">
              {data.groups.map((group, index) => (
                <article className="group-card" key={group.id}>
                  <div className="group-top">
                    <span className="file-icon"><FolderOpen size={20} /></span>
                    <span className="file-type">{index === 0 ? 'ARQUIVO DO TRIBUNAL' : 'ARQUIVO DO TRIBUNAL'}</span>
                  </div>
                  <div className="group-monogram">{group.name.toLowerCase().includes('família') ? 'F' : 'S'}</div>
                  <h3>{group.name}</h3>
                  <p>{group.description || 'Grupo cadastrado no acervo oficial.'}</p>
                  <div className="group-footer">
                    <span><MessageSquare size={14} /> {number(group.messageCount)} mensagens</span>
                    <span className={group.messageCount > 0 ? 'imported' : 'soon'}>
                      {group.messageCount > 0 ? 'DADOS IMPORTADOS' : 'AGUARDANDO IMPORTAÇÃO'}
                    </span>
                  </div>
                  {group.source_file_name && <small className="source-file">ORIGEM: {group.source_file_name}</small>}
                </article>
              ))}
            </div>
          )}
        </section>}

        {isAdmin && activeArea === 'importacao' && <section className="area-page"><Importer onImported={() => loadDashboard({ silent: true })} /></section>}

        
        {activeArea === 'dossies' && <section id="dossies" className="section area-page">
          <div className="dossier-masthead">
            <div className="eyebrow">EDIÇÃO ESPECIAL · ARQUIVO DOS BÃO</div>
            <h2>O QUE DIZEM<br/><em>OS AUTOS?</em></h2>
            <p>Perfis, registros e histórias preservadas do nosso grupo. A zoeira é editorial; os dados são do acervo.</p>
            <div className="masthead-meta"><span>{number(data.stats.members)} PARTICIPANTES NO ACERVO</span><span>REGISTROS DOCUMENTAIS</span></div>
            <div className="byline">DOSSIÊ DOCUMENTAL <strong>·</strong> LEITURA EDITORIAL</div>
          </div>
          <div className="section-heading">
            <div><div className="eyebrow">02 / REGISTROS INDIVIDUAIS</div><h2>Dossiês dos participantes</h2></div>
            <span className="coming">RASCUNHOS PRIVADOS</span>
          </div>
          {!selectedDossier ? <>
            <p className="section-intro">Abra uma ficha para ler evidências selecionadas e consultar as 50 mensagens mais recentes vinculadas ao participante.</p>
            <label className="dossier-search"><Search size={18}/><input value={dossierSearch} onChange={(event) => setDossierSearch(event.target.value)} placeholder="Buscar participante no arquivo..." /></label>
            {loading ? <div className="empty-state"><LoaderCircle className="spin" size={20} /> ORGANIZANDO OS DOSSIÊS...</div> : data.dossiers.length === 0 ? <div className="empty-state">Nenhum dossiê cadastrado.</div> :
              <div className="group-grid dossier-grid">{data.dossiers.filter((dossier) => (dossier.members?.display_name || dossier.title).toLowerCase().includes(dossierSearch.toLowerCase())).map((dossier, index) => <button className="group-card dossier-card dossier-open" key={dossier.id} type="button" onClick={() => openDossier(dossier)}>
                <div className={"dossier-card-art " + (dossier.coverUrl ? 'has-cover' : '')} style={dossier.coverUrl ? {backgroundImage: 'linear-gradient(180deg,transparent,#100d10bb),url("' + dossier.coverUrl + '")'} : undefined}><span>ARQUIVO Nº {String(index + 1).padStart(3,'0')}</span><FolderOpen size={25}/></div>
                <div className="group-top"><span className="file-icon"><FolderOpen size={20} /></span><span className="file-type">ABRIR DOSSIÊ <ArrowUpRight size={13} /></span></div>
                <h3>{dossier.members?.display_name || dossier.title.replace("Dossiê — ", "")}</h3><p>{dossier.summary || "Registro individual do acervo."}</p>
                <div className="group-footer"><span><Shield size={14} /> {dossier.verdict || "STATUS NÃO DEFINIDO"}</span><span className="soon">{dossier.is_published ? "PUBLICADO" : "RASCUNHO"}</span></div>
              </button>)}</div>}
          </> : <>
            <button className="profile-back" type="button" onClick={() => {setSelectedDossier(null);setProfileTab('evidencias');}}>← VOLTAR À EDIÇÃO</button>
            <div className="profile-cover">
              <div className={'profile-cover-image ' + (selectedDossier.coverUrl ? 'has-cover' : '')} style={selectedDossier.coverUrl ? {backgroundImage: 'linear-gradient(90deg,#100d10 0%,#100d10aa 42%,#100d1088 60%,transparent),url("' + selectedDossier.coverUrl + '")'} : undefined}/>
              <div className="profile-cover-copy"><div className="eyebrow">DOSSIÊ INDIVIDUAL · REGISTRO DO PARTICIPANTE</div><div className="profile-kicker">ARQUIVO ESPECIAL</div><h2>{selectedDossier.members?.display_name || selectedDossier.title}</h2><p>{selectedDossier.summary?.split('\n')[0] || "Um perfil em construção a partir dos registros do grupo."}</p><span className="coming">{selectedDossier.is_published ? "PUBLICADO" : "ACERVO PRIVADO"}</span><div className="profile-byline">REGISTRO DOCUMENTAL <strong>·</strong> ACERVO DO TRIBUNAL</div></div>
              <div className="profile-cover-number">Nº<br/>{selectedDossier.id.slice(0,4).toUpperCase()}</div>
            </div>
            <div className="profile-tabs" role="tablist" aria-label="Seções do dossiê">
              <button className={profileTab==='evidencias'?'active':''} onClick={()=>setProfileTab('evidencias')} type="button">Evidências <span>{profileData.evidence.length}</span></button>
              <button className={profileTab==='mensagens'?'active':''} onClick={()=>setProfileTab('mensagens')} type="button">Histórico <span>{profileData.messages.length}</span></button>
              <button className={profileTab==='ficha'?'active':''} onClick={()=>setProfileTab('ficha')} type="button">Ficha editorial</button>
              <button className={profileTab==='galeria'?'active':''} onClick={()=>setProfileTab('galeria')} type="button">Fotos <span>+</span></button>
            </div>
            {profileError && <div className="data-alert" role="alert"><strong>Falha ao carregar o perfil.</strong><span>{profileError}</span></div>}
            {profileLoading ? <div className="empty-state"><LoaderCircle className="spin" size={20}/> CARREGANDO HISTÓRICO...</div> : <>
              <div className={`profile-section ${profileTab==='evidencias'?'tab-visible':'tab-hidden'}`}><div className="section-heading"><div><div className="eyebrow">01 / PROVAS SELECIONADAS</div><h2>Evidências do dossiê</h2></div><span className="coming">{profileData.evidence.length} REGISTROS</span></div>
                {profileData.evidence.length ? <div className="evidence-list">{profileData.evidence.map((item) => <article className="evidence-card" key={item.id}><blockquote>“{item.quote || item.messages?.body || "Registro sem transcrição textual."}”</blockquote>{item.commentary && <p>{item.commentary}</p>}<small>{item.messages?.sent_at ? new Date(item.messages.sent_at).toLocaleString("pt-BR") : "Data não informada"} · {item.messages?.chat_groups?.name || "Grupo não identificado"}</small></article>)}</div> : <div className="empty-state">Nenhuma evidência selecionada para este dossiê ainda.</div>}
              </div>
              <div className={`profile-section ${profileTab==='mensagens'?'tab-visible':'tab-hidden'}`}><div className="section-heading"><div><div className="eyebrow">02 / HISTÓRICO DO WHATSAPP</div><h2>Mensagens recentes</h2></div><span className="coming">ATÉ 50 MENSAGENS</span></div>
                {profileData.messages.length ? <div className="message-history">{profileData.messages.map((message) => <article className="message-row" key={message.id}><div className="message-meta"><strong>{message.sender_name_original}</strong><span>{new Date(message.sent_at).toLocaleString("pt-BR")} · {message.chat_groups?.name || "Grupo"}</span></div><p>{message.body}</p>{message.message_type !== "text" && <small className="message-type">{message.message_type.toUpperCase()}</small>}</article>)}</div> : <div className="empty-state">Nenhuma mensagem vinculada a este participante.</div>}
              </div>
              <div className={`profile-section ${profileTab==='galeria'?'tab-visible':'tab-hidden'}`}><Gallery isAdmin={isAdmin} memberId={selectedDossier.member_id}/></div>
              <div className={`profile-section editorial-sheet ${profileTab==='ficha'?'tab-visible':'tab-hidden'}`}>
                <div className="eyebrow">03 / NOTA DA REDAÇÃO</div><h2>Retrato documental de {selectedDossier.members?.display_name || 'participante'}</h2>
                <p>Resumo calculado a partir das mensagens importadas e das evidências vinculadas a este dossiê. Os indicadores medem presença no acervo; não definem personalidade, caráter ou comportamento fora dos registros.</p>
                <div className="editorial-facts">
                  <span><b>{number(profileData.stats.totalMessages)}</b> mensagens no acervo</span>
                  <span><b>{number(profileData.evidence.length)}</b> evidências selecionadas</span>
                  <span><b>{profileData.stats.firstMessageAt ? new Date(profileData.stats.firstMessageAt).toLocaleDateString('pt-BR') : '—'}</b> primeiro registro</span>
                  <span><b>{profileData.stats.lastMessageAt ? new Date(profileData.stats.lastMessageAt).toLocaleDateString('pt-BR') : '—'}</b> registro mais recente</span>
                  <span><b>{selectedDossier.is_published ? 'Sim' : 'Não'}</b> publicação pública</span>
                </div>
                <div className="editorial-note"><strong>Critério editorial</strong><p>As mensagens exibidas na aba Histórico são as 50 mais recentes. O total acima considera todos os registros associados ao participante no banco de dados.</p></div>
              </div>
            </>}
          </>}
        </section>}

        {activeArea === 'galeria' && <section className="area-page"><Gallery isAdmin={isAdmin}/></section>}

        {activeArea === 'ranking' && <section id="ranking" className="section ranking-section area-page">
          <div className="section-heading">
            <div><div className="eyebrow">03 / QUADRO DE HONRA (OU NÃO)</div><h2>O ranking dos Bão</h2></div>
            <span className="coming">MÉTRICAS DO ACERVO</span>
          </div>
          <p className="section-intro">Classificações calculadas automaticamente a partir dos registros importados. São métricas de atividade, não julgamentos sobre as pessoas.</p>
          {loading ? (
            <div className="empty-state"><LoaderCircle className="spin" size={20} /> CALCULANDO OS RANKINGS...</div>
          ) : data.rankings.length === 0 ? (
            <div className="empty-state">Nenhuma categoria cadastrada.</div>
          ) : (
            <div className="ranking-categories">
              {data.rankings.map((category) => (
                <article className="ranking-category" key={category.id}>
                  <div className="ranking-category-heading">
                    <div><h3>{category.name}</h3><p>{category.description}</p></div>
                    <span>{category.scoring_label}</span>
                  </div>
                  <div className="rank-list">
                    {category.entries.slice(0, 10).map((entry) => (
                      <div className="rank-row" key={entry.position}>
                        <b>{String(entry.position).padStart(2, '0')}</b>
                        <div><strong>{entry.members?.display_name || 'Participante não identificado'}</strong><small>{entry.note}</small></div>
                        <span>{number(Number(entry.score))}</span>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>}

        {activeArea === 'regras' && <section id="regras" className="notice area-page">
          <span><LockKeyhole size={20} /></span>
          <div>
            <strong>Integridade do arquivo acima de tudo.</strong>
            <p>Os dossiês e rankings serão construídos a partir das mensagens originais. Nenhuma fala, data ou acontecimento será inventado. O acesso público só será liberado depois da revisão de privacidade.</p>
          </div>
        </section>}
        {activeArea !== 'inicio' && <footer className="area-footer"><span>© 2026 TRIBUNAL DOS BÃO</span><span>FEITO COM RESPEITO — E UM POUCO DE DEBOCHE.</span></footer>}
      </main>
    </div>
  );
}

function LoginScreen({ onLogin, busy, error }) {
  const [email, setEmail] = React.useState(ADMIN_EMAIL);
  const [password, setPassword] = React.useState('');

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="auth-mark"><Scale size={30} /></div>
        <div className="eyebrow">ACESSO RESTRITO · ARQUIVO PRIVADO</div>
        <h1>Tribunal <em>dos Bão.</em></h1>
        <p className="auth-intro">Identifique-se para acessar os arquivos do tribunal.</p>
        <form onSubmit={(event) => { event.preventDefault(); onLogin(email.trim().toLowerCase(), password); }}>
          <label htmlFor="admin-email">E-MAIL DE ACESSO</label>
          <input id="admin-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <label htmlFor="admin-password">SENHA</label>
          <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          <button className="auth-submit" type="submit" disabled={busy}>
            {busy ? <><LoaderCircle className="spin" size={16} /> VALIDANDO ACESSO</> : 'ENTRAR NO TRIBUNAL'}
          </button>
        </form>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <div className="auth-foot"><LockKeyhole size={14} /> ACESSO RESTRITO A CONTAS AUTORIZADAS</div>
      </section>
    </main>
  );
}

function App() {
  const [session, setSession] = React.useState(null);
  const [checking, setChecking] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    if (!supabase) { setChecking(false); return undefined; }
    let alive = true;
    supabase.auth.getSession()
      .then(({ data }) => { if (alive) setSession(data.session); })
      .catch(() => { if (alive) setError('Não foi possível validar a sessão. Tente novamente.'); })
      .finally(() => { if (alive) setChecking(false); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => { alive = false; subscription.unsubscribe(); };
  }, []);

  React.useEffect(() => {
    if (!session?.user) return;
    const role = session.user.app_metadata?.role;
    const authorized = (role === 'admin' && session.user.email?.toLowerCase() === ADMIN_EMAIL) || role === 'viewer';
    if (!authorized) {
      setError('Esta conta não possui autorização de administrador.');
      supabase.auth.signOut().catch(() => {});
      setSession(null);
    }
  }, [session]);

  async function handleLogin(email, password) {
    setError('');
    setBusy(true);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      const role = data.user?.app_metadata?.role;
      const authorized = (role === 'admin' && data.user?.email?.toLowerCase() === ADMIN_EMAIL) || role === 'viewer';
      if (!authorized) {
        await supabase.auth.signOut();
        setSession(null);
        setError('A conta existe, mas não recebeu a permissão de administrador.');
      }
    } catch (loginError) {
      setError(loginError?.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : (loginError?.message || 'Falha ao entrar. Tente novamente.'));
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setSession(null);
    setError('');
  }

  if (!supabaseConfigError && checking) {
    return <main className="auth-shell"><div className="auth-loading"><LoaderCircle className="spin" size={24} /> VERIFICANDO SESSÃO...</div></main>;
  }
  if (supabaseConfigError) {
    return <main className="auth-shell"><section className="auth-card"><div className="auth-mark"><Scale size={30} /></div><h1>Configuração <em>pendente.</em></h1><p className="auth-error">O acesso ao banco ainda não está configurado. Verifique VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no ambiente de deploy.</p></section></main>;
  }
  const sessionRole = session?.user?.app_metadata?.role;
  const isAdmin = sessionRole === 'admin' && session?.user?.email?.toLowerCase() === ADMIN_EMAIL;
  if (session?.user && (isAdmin || sessionRole === 'viewer')) {
    return <Dashboard onSignOut={handleSignOut} email={session.user.email} isAdmin={isAdmin} />;
  }
  return <LoginScreen onLogin={handleLogin} busy={busy} error={error} />;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
