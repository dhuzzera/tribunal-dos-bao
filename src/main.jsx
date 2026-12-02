import React from 'react';
import { createRoot } from 'react-dom/client';
import { Scale, Search, Shield, Users, MessageSquare, Trophy, FolderOpen, Gavel, ArrowUpRight, LockKeyhole, LogOut, LoaderCircle } from 'lucide-react';
import { supabase, supabaseConfigError } from './lib/supabase';
import './styles.css';

const ADMIN_EMAIL = 'du1000bauer@gmail.com';
const groups=[{name:'Os Bão — Família',type:'ARQUIVO PRINCIPAL',count:'38.583',note:'O grupo onde tudo começou.',initials:'F'},{name:'Os Bão — Ala Solteira',type:'ARQUIVO SECUNDÁRIO',count:'3.962',note:'A ala especializada em causar.',initials:'S'}];
const ranks=[{position:'01',name:'Dossiês em preparação',detail:'Aguardando importação das conversas',score:'—'},{position:'02',name:'Provas verificadas',detail:'Mensagens originais preservadas',score:'—'},{position:'03',name:'Veredito pendente',detail:'O júri ainda será convocado',score:'—'}];

function Dashboard({onSignOut,email}) {
  return <div className="app-shell"><aside className="sidebar"><a className="brand" href="#inicio"><span className="brand-mark"><Scale size={22}/></span><span><b>TRIBUNAL</b><small>DOS BÃO · DESDE SEMPRE</small></span></a><div className="side-label">NAVEGAÇÃO</div><nav><a className="active" href="#inicio"><FolderOpen size={17}/> Visão geral</a><a href="#arquivos"><Users size={17}/> Grupos</a><a href="#ranking"><Trophy size={17}/> Rankings</a><a href="#regras"><Shield size={17}/> Regras do arquivo</a></nav><div className="sidebar-bottom"><div className="seal"><Gavel size={19}/><span>JUSTIÇA<br/>SEJA FEITA</span></div><p>Um arquivo feito pelos Bão, para os Bão.</p><small>EDIÇÃO 2026 · VERSÃO 1.0</small></div></aside><main id="inicio" className="main-content"><header className="topbar"><div className="breadcrumb">ARQUIVO GERAL <span>/</span> PAINEL INICIAL</div><div className="admin-session"><span>{email}</span><button type="button" onClick={onSignOut} aria-label="Sair"><LogOut size={15}/> SAIR</button></div></header><section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> DOCUMENTO OFICIAL Nº 001/2026</div><h1>A verdade sempre<br/><em>aparece no grupo.</em></h1><p>Bem-vindo ao Tribunal dos Bão. Aqui, as histórias são registradas, as provas são preservadas e ninguém está acima da zoeira.</p><a className="hero-link" href="#arquivos">EXPLORAR OS ARQUIVOS <ArrowUpRight size={16}/></a></div><div className="hero-stamp"><div className="stamp-ring"><Scale size={46}/><span>TRIBUNAL<br/>DOS BÃO</span><small>INSTITUÍDO EM 2026</small></div></div></section><section className="stats"><article><span className="stat-icon"><MessageSquare size={18}/></span><div><small>MENSAGENS NO ACERVO</small><strong>42.545</strong><label>Registros históricos estimados</label></div></article><article><span className="stat-icon"><Users size={18}/></span><div><small>GRUPOS ARQUIVADOS</small><strong>02</strong><label>Família e Ala Solteira</label></div></article><article><span className="stat-icon"><FolderOpen size={18}/></span><div><small>DOSSIÊS INDIVIDUAIS</small><strong>EM BREVE</strong><label>Em fase de organização</label></div></article></section><section id="arquivos" className="section"><div className="section-heading"><div><div className="eyebrow">01 / ACERVO DIGITAL</div><h2>Os arquivos do caso</h2></div><button className="search-button" type="button" aria-label="Busca indisponível nesta versão"><Search size={17}/> BUSCA EM BREVE</button></div><div className="group-grid">{groups.map(g=><article className="group-card" key={g.name}><div className="group-top"><span className="file-icon"><FolderOpen size={20}/></span><span className="file-type">{g.type}</span></div><div className="group-monogram">{g.initials}</div><h3>{g.name}</h3><p>{g.note}</p><div className="group-footer"><span><MessageSquare size={14}/> {g.count} mensagens no histórico</span><span className="soon">IMPORTAÇÃO PENDENTE</span></div></article>)}</div></section><section id="ranking" className="section ranking-section"><div className="section-heading"><div><div className="eyebrow">02 / QUADRO DE HONRA (OU NÃO)</div><h2>O ranking dos Bão</h2></div><span className="coming">EM CONSTRUÇÃO</span></div><div className="rank-list">{ranks.map(r=><div className="rank-row" key={r.position}><b>{r.position}</b><div><strong>{r.name}</strong><small>{r.detail}</small></div><span>{r.score}</span></div>)}</div></section><section id="regras" className="notice"><span><LockKeyhole size={20}/></span><div><strong>Integridade do arquivo acima de tudo.</strong><p>Os dossiês e rankings serão construídos a partir das mensagens originais. Nenhuma fala, data ou acontecimento será inventado. O acesso público só será liberado depois da revisão de privacidade.</p></div></section><footer><span>© 2026 TRIBUNAL DOS BÃO</span><span>FEITO COM RESPEITO — E UM POUCO DE DEBOCHE.</span></footer></main></div>;
}

function LoginScreen({onLogin,busy,error}) {
  const [email,setEmail]=React.useState(ADMIN_EMAIL);
  const [password,setPassword]=React.useState('');
  return <main className="auth-shell"><section className="auth-card"><div className="auth-mark"><Scale size={30}/></div><div className="eyebrow">ACESSO RESTRITO · ARQUIVO PRIVADO</div><h1>Tribunal <em>dos Bão.</em></h1><p className="auth-intro">Identifique-se para acessar os arquivos do tribunal.</p><form onSubmit={e=>{e.preventDefault();onLogin(email.trim().toLowerCase(),password);}}><label htmlFor="admin-email">E-MAIL DO ADMINISTRADOR</label><input id="admin-email" type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/><label htmlFor="admin-password">SENHA</label><input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="auth-submit" type="submit" disabled={busy}>{busy?<><LoaderCircle className="spin" size={16}/> VALIDANDO ACESSO</>:'ENTRAR NO TRIBUNAL'}</button></form>{error&&<p className="auth-error" role="alert">{error}</p>}<div className="auth-foot"><LockKeyhole size={14}/> ACESSO EXCLUSIVO AO ADMINISTRADOR AUTORIZADO</div></section></main>;
}

function App(){
  const [session,setSession]=React.useState(null);
  const [checking,setChecking]=React.useState(true);
  const [busy,setBusy]=React.useState(false);
  const [error,setError]=React.useState('');
  React.useEffect(()=>{
    if(!supabase){setChecking(false);return;}
    let alive=true;
    supabase.auth.getSession().then(({data})=>{if(alive)setSession(data.session);}).catch(()=>{if(alive)setError('Não foi possível validar a sessão. Tente novamente.');}).finally(()=>{if(alive)setChecking(false);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,nextSession)=>{setSession(nextSession);});
    return ()=>{alive=false;subscription.unsubscribe();};
  },[]);
  React.useEffect(()=>{
    if(!session?.user)return;
    const authorized=session.user.email?.toLowerCase()===ADMIN_EMAIL && session.user.app_metadata?.role==='admin';
    if(!authorized){
      setError('Esta conta não possui autorização de administrador.');
      supabase.auth.signOut().catch(()=>{});
      setSession(null);
    }
  },[session]);
  async function handleLogin(email,password){
    setError('');
    if(email!==ADMIN_EMAIL){setError('Este e-mail não está autorizado para o Tribunal.');return;}
    setBusy(true);
    try{
      const {data,error:authError}=await supabase.auth.signInWithPassword({email,password});
      if(authError)throw authError;
      const user=data.user;
      if(user?.email?.toLowerCase()!==ADMIN_EMAIL || user?.app_metadata?.role!=='admin'){
        await supabase.auth.signOut();
        setSession(null);
        setError('A conta existe, mas ainda não recebeu a permissão de administrador.');
      }
    }catch(err){setError(err?.message==='Invalid login credentials'?'E-mail ou senha incorretos.':(err?.message||'Falha ao entrar. Tente novamente.'));}
    finally{setBusy(false);}
  }
  async function handleSignOut(){await supabase.auth.signOut();setSession(null);setError('');}
  if(!supabaseConfigError && checking)return <main className="auth-shell"><div className="auth-loading"><LoaderCircle className="spin" size={24}/> VERIFICANDO SESSÃO...</div></main>;
  if(supabaseConfigError)return <main className="auth-shell"><section className="auth-card"><div className="auth-mark"><Scale size={30}/></div><h1>Configuração <em>pendente.</em></h1><p className="auth-error">O acesso ao banco ainda não está configurado. Verifique as variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no ambiente de deploy.</p></section></main>;
  if(session?.user?.email?.toLowerCase()===ADMIN_EMAIL && session.user.app_metadata?.role==='admin')return <Dashboard onSignOut={handleSignOut} email={session.user.email}/>;
  return <LoginScreen onLogin={handleLogin} busy={busy} error={error}/>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);