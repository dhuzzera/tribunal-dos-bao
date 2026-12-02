import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  Scale, Search, Shield, Users, MessageSquare, Trophy, FolderOpen, Images,
  Gavel, ArrowUpRight, LockKeyhole, LogOut, LoaderCircle, RefreshCw,
  Activity, Fingerprint, FileWarning, Archive, Database, ClipboardList, Radio,
  BadgeCheck, ScanLine, ChevronRight, ShieldAlert, Clock3, Camera, BookOpenCheck,
  LayoutDashboard, FileStack
} from 'lucide-react';
import { supabase, supabaseConfigError } from './lib/supabase';
import Importer from './components/Importer';
import Gallery from './components/Gallery';
import BreakingNews from './components/BreakingNews';
import './styles.css';

const ADMIN_EMAIL = 'du1000bauer@gmail.com';

const number = (value) => new Intl.NumberFormat('pt-BR').format(value ?? 0);

const dossierEditorial = {
  'Dossiê — Vinicius Martinez': {
    alias:'Vinee Primo', role:'A usina de comunicação da diretoria',
    roast:'O maior produtor de mensagens do arquivo e, aparentemente, o único empresário capaz de tratar horário de funcionamento como uma sugestão artística. Promete que está chegando às 19h e às 22h ainda está negociando com o próprio chuveiro. Consegue transformar uma ida ao rolê numa operação logística de três atos, com localização em tempo real, desculpa de última hora e desaparecimento no banheiro. Defendeu a Verve com a convicção de quem está recebendo comissão da fabricante — e ainda administra comunicados do grupo como se fosse presidente de uma república que tem 14 habitantes e nenhum compromisso com o horário. A SaborosaMente vende marmita; o Vinee vende expectativa. E a expectativa quase sempre chega fria.',
    quote:'Mano mas eu curti a Vervezinha', date:'25/05/2024 · defesa pública da Verve',
    tags:['volume industrial','diretoria informal','defesa de produto']
  },
  'Dossiê — Zigue': {
    alias:'Eric Gabriel Nalevaia', role:'O fisioterapeuta do caos',
    roast:'O fisioterapeuta que passa o dia cuidando da postura alheia e a noite tentando recuperar a própria dignidade no grupo. Tem talento raro para transformar uma piada ruim em evento de múltiplas mensagens apagadas: não apaga o erro, faz uma limpeza de cena digital. O arquivo registra o clássico “Tentei fazer graça. Deu errado”, uma espécie de laudo técnico emitido pelo próprio paciente. Também consegue transformar qualquer derrota esportiva em coletiva de imprensa. Se existisse campeonato mundial de explicar por que a piada não funcionou, Zigue seria vice-campeão — porque provavelmente teria apagado a inscrição.',
    quote:'Tentei fazer graça', date:'04/07/2025 · transparência humorística',
    tags:['argumentação','ranking','autocrítica documentada']
  },
  'Dossiê — Muziol': {
    alias:'Lucas Muziol', role:'O ministro do ranking',
    roast:'O patriarca da calamidade e ministro vitalício de um ranking que ninguém pediu, mas todo mundo consulta. Lucas olha para um fim de semana comum e pensa: “isso precisa de regulamento, pontuação, comissão e uma votação extraordinária”. Criou uma estrutura administrativa mais complexa que muito condomínio, só que a pauta é decidir quem foi mais cuiudo ou mais macio. Fiscaliza até o horário de almoço do Vinee, como se o expediente da loja fosse assunto de segurança nacional. O homem não vai para o rolê: ele abre uma sindicância com open bar. Se a ONU descobrir essa burocracia, vai pedir ajuda para organizar as próprias assembleias.',
    quote:'Nem sempre as primeiras posições são as melhores.', date:'11/11/2024 · filosofia oficial do ranking',
    tags:['presidência da diretoria','auditoria de rolê','burocracia esportiva']
  },
  'Dossiê — Edu Muehlbauer': {
    alias:'Eduardo Muehlbauer', role:'O gerente de crise do Kwid',
    roast:'O cidadão que conseguiu transformar um Renault Kwid em personagem principal de uma franquia cinematográfica. O carro tem apelido, inauguração, sapatinhos e mais desenvolvimento de personagem que muito protagonista da Netflix. No Rancho, depois de uma noite que virou patrimônio histórico, a prioridade era recuperar cobertor e travesseiro — porque a civilização pode ruir, mas o enxoval precisa voltar para casa. Também tem uma habilidade comercial admirável de negociar cada centavo como se estivesse comprando uma ilha. O Kwid não é um veículo: é um estudo de caso sobre como um homem consegue criar 14 temporadas de conteúdo com um carro de entrada e uma sequência de decisões questionáveis.',
    quote:'será que o seu Geraldo deixa ir lá buscar meu cobertor e os travesseiro?', date:'06/05/2024 · operação resgate do enxoval',
    tags:['Kwid heritage','logística do rolê','patrimônio têxtil']
  },
  'Dossiê — Allan Giordani': {
    alias:'Allan Giordani', role:'O convocador de reuniões presenciais',
    roast:'O aposentado precoce que aparentemente descobriu o segredo do capitalismo: trabalhar o suficiente para poder desaparecer o restante do dia. O relatório o descreve numa rotina de entregas da Shopee antes das 9h e descanso em horário integral — uma espécie de funcionário público do próprio sono. Passou um bom tempo discursando sobre a liberdade dos solteiros e, quando o amor bateu à porta, o setor de eventos perdeu um funcionário e ganhou um fantasma. Ainda conseguiu transformar uma carteirinha em PDF numa questão de logística para economizar meia-entrada. Allan não abandonou os rolês: apenas terceirizou a presença para a memória dos outros.',
    quote:'Vamos conversar de perto', date:'06/05/2024 · convocação nominal',
    tags:['comentarista','pós-jogo','reunião presencial']
  },
  'Dossiê — Amaro': {
    alias:'Gabriel Amaro', role:'O proprietário da sede não oficial',
    roast:'O general aposentado que trocou a linha de frente da cachaça pelo conselho administrativo da vida doméstica, mas ainda mantém a Amaros House como território soberano. A frase “enquanto a Amaros House for o point vocês vão ter que me engolir” não foi convite: foi escritura pública com firma reconhecida. Reclama do preço do chopp, fiscaliza o Vinee e aparece para distribuir carteirada moral — até alguém mencionar duas doses e o velho espírito de guerra pedir baixa da aposentadoria. É o único homem que consegue estar fora do rolê e, mesmo assim, agir como dono do estabelecimento, do estacionamento e da opinião dos presentes.',
    quote:'Enquanto a amaros house for o point vcs vão ter que me engolir', date:'09/08/2024 · comunicado imobiliário',
    tags:['infraestrutura','anfitrião','sede da resenha']
  },
  'Dossiê — Vitinho': {
    alias:'Vitor Filipp ADV', role:'O reforço que já chegou avaliando a diretoria',
    roast:'O jovem que tenta manter a postura institucional durante o expediente, mas foi incorporado ao folclore do grupo por episódios que a diretoria prefere tratar em sessão reservada. Chegou com energia de quem tem currículo, cargo e agenda; o grupo imediatamente tratou de testar se a compostura sobreviveria a uma noite de resenha. Ainda encontrou tempo para elogiar a diretoria Jim Carrey pelo ranking — prova de que aprendeu rápido a bajular a comissão que controla sua própria ficha. Vitinho tem futuro: se continuar assim, em breve estará presidindo uma comissão que investiga por que foi convocado para a comissão.',
    quote:'parabéns diretoria Jim Carrey, ficou muito bão o ranking', date:'27/04/2026 · avaliação da diretoria',
    tags:['reforço','avaliação de gestão','ranking']
  },
  'Dossiê — Gustavinho': {
    alias:'Gustavinho', role:'O estreante que entrou mirando o pódio',
    roast:'O novato que chegou e pulou a etapa de conhecer o pessoal: foi direto para o pódio. Entrou no radar pelo Festival de Inverno, sinuca e histórias de competição, como quem chega atrasado na aula e ainda pergunta se já pode fazer a prova final. Tem uma confiança esportiva que merece patrocínio, especialmente considerando que o grupo considera uma noite de sinuca um evento de relevância municipal. Gustavinho ainda está aprendendo os nomes, mas já entendeu a regra mais importante: se tiver ranking, existe chance de sair com troféu e uma história que ninguém vai deixar morrer.',
    quote:'Gab e Gustavinho ganharam o ranking da noite', date:'07/07/2025 · Festival de Inverno',
    tags:['estreante de impacto','competitividade','pódio']
  },
  'Dossiê — Gabriel Muziol': {
    alias:'Gabriel Muziol', role:'O Zeus do Muzi Fest',
    roast:'O Zeus do Muzi Fest — título que parece grandioso até lembrar que foi conquistado num ecossistema onde a mitologia oficial é decidida por amigos com acesso a uma enquete. Ganhou o primeiro lugar e recebeu nome de divindade; agora precisa lidar com a responsabilidade de um deus cujo Olimpo provavelmente tem copo descartável, caixa de som estourada e alguém perguntando quem vai buscar gelo. O maior desafio é não ser confundido com Gabriel Amaro, porque até o cadastro do Tribunal precisa de intervenção divina para separar os dois.',
    quote:'famoso Zeus para os mais íntimos', date:'24/11/2025 · Ranking Muzi Fest',
    tags:['Zeus','Muzi Fest','mitologia própria']
  },
  'Dossiê — Schoffel': {
    alias:'Jean Schoffel', role:'O nome recorrente na lista de presença',
    roast:'O sócio honorário que desenvolveu uma técnica avançada de presença: avisa que está indo, pede localização, deixa todo mundo esperando e aparece com a frequência de um eclipse. Sai da fábrica tarde, tem vida organizada e compromissos de adulto — três características que, dentro d’Os Bão, já são praticamente prova de que está abandonando a juventude. Conseguiu casar, viajar, formar família e ainda preservar o título de ausente oficial. Jean não falta aos eventos: ele mantém a expectativa viva. É o único participante cuja presença é contabilizada antes de acontecer e cancelada depois.',
    quote:null, date:null,
    tags:['elenco recorrente','presença sob auditoria','sócio honorário']
  },
  'Dossiê — Luca Raphael': {
    alias:'Luca Raphael', role:'O estreante com aniversário premiado',
    roast:'Chegou ao arquivo em novembro de 2025 e já conseguiu transformar o próprio aniversário em critério de pontuação. No Luca & Zigue Fest, a terceira colocação veio pelo excelente evento proporcionado — basicamente, foi promovido por oferecer infraestrutura e bolo. É uma estratégia genial: enquanto os outros precisam acumular histórias constrangedoras para subir no ranking, Luca aparentemente descobriu que basta servir bem os convidados. O Tribunal respeita esse empreendedorismo, mas recomenda cuidado: daqui a pouco vão cobrar ingresso para a própria festa e chamar de taxa de inscrição.',
    quote:'Vai ficar com a terceira colocação pelo excelente aniversário proporcionado', date:'07/03/2026 · Ranking Luca & Zigue Fest',
    tags:['estreante','aniversário premiado','registro alternativo não consolidado']
  },
  'Dossiê — Carlos Eduardo': {
    alias:'Carlos Eduardo', role:'O retorno triunfal',
    roast:'O retorno triunfal: aparece, participa, some do radar e reaparece quando existe evento, ranking ou oportunidade de entrar para a ata. Tem uma carreira de participação que parece série cancelada e renovada sem aviso. Foi lembrado por presença em fim de semana e voltou ao pódio em 2026 — uma trajetória inspiradora para quem acredita que consistência é superestimada. Carlos não precisa estar em todas as conversas; ele só precisa aparecer na hora certa para que a diretoria tenha material para mais uma cerimônia de premiação.',
    quote:null, date:null,
    tags:['retorno registrado','presença em eventos','pódio']
  },
  'Dossiê — Monteiro': {
    alias:'Rafael Cardoso', role:'O participante de baixa exposição documental',
    roast:'O cidadão que conseguiu ser expulso da própria resenha por começar a namorar — uma decisão administrativa tão absurda que só poderia ter saído da diretoria dos Bão. Depois voltou ao ecossistema com novos empreendimentos: galo sedoso, brinquedo inflável do Stitch e uma energia de comerciante de feira que encontrou o nicho mais específico do Planalto Norte. Enquanto os outros discutem quem é cuiudo, Monteiro está tentando monetizar a fauna e alugar entretenimento infantil. O homem não voltou para o grupo: voltou com um plano de negócios.',
    quote:null, date:null,
    tags:['participação discreta','identidade alternativa não consolidada','baixo volume']
  },
  'Dossiê — Ziguinho': {
    alias:'Lucas Zig', role:'O Zigue em outra frequência',
    roast:'O Lucas Zig, também conhecido como Ziguinho, é a prova de que até o arquivo precisa de legenda para entender o elenco. Enquanto o Zigue já ocupa espaço suficiente para justificar uma ala própria, Ziguinho aparece como uma frequência paralela da mesma novela. Participa do folclore dos eventos e deixa a diretoria com a missão de não misturar dois nomes parecidos — tarefa que, convenhamos, já é mais organização do que o grupo merece. Seu maior feito administrativo talvez seja obrigar o Tribunal a escrever “não confundir” na ficha.',
    quote:null, date:null,
    tags:['elenco recorrente','presença em eventos','alias registrado']
  },
  'Dossiê — Iltinho': {
    alias:'Iltinho', role:'O recém-chegado com amostra ainda pequena',
    roast:'Chegou ao arquivo em 2026 e mal teve tempo de descobrir onde fica a cozinha antes de ser convocado para enquete, provocação e discussão de pênalti. É o estagiário que entrou na empresa e, no primeiro dia, já recebeu uma sindicância, três formulários e convite para a confraternização que termina às 7h. O volume de mensagens ainda é pequeno, então não vamos inventar currículo: por enquanto, Iltinho é o novato que entrou numa turma completamente desregulada e, em vez de pedir transferência, resolveu ficar para ver o tamanho do estrago.',
    quote:null, date:null,
    tags:['amostra limitada','estreante','já entrou na ata']
  }
};

const dossierIndex = {
  'Dossiê — Vinicius Martinez': 'NÍVEL 5 · DIRETORIA',
  'Dossiê — Zigue': 'NÍVEL 4 · CAOS',
  'Dossiê — Muziol': 'NÍVEL 5 · REGULAMENTO',
  'Dossiê — Edu Muehlbauer': 'NÍVEL 5 · MADRUGADA',
  'Dossiê — Allan Giordani': 'NÍVEL 4 · REUNIÃO',
  'Dossiê — Amaro': 'NÍVEL 4 · SEDE',
  'Dossiê — Vitinho': 'NÍVEL 3 · JURÍDICO',
  'Dossiê — Gustavinho': 'NÍVEL 3 · ESTREIA',
  'Dossiê — Gabriel Muziol': 'NÍVEL 4 · ZEUS',
  'Dossiê — Schoffel': 'NÍVEL 3 · INVISIBILIDADE',
  'Dossiê — Luca Raphael': 'NÍVEL 3 · EVENTOS',
  'Dossiê — Carlos Eduardo': 'NÍVEL 3 · RETORNO',
  'Dossiê — Monteiro': 'NÍVEL 4 · COMÉRCIO',
  'Dossiê — Ziguinho': 'NÍVEL 3 · FREQUÊNCIA',
  'Dossiê — Iltinho': 'NÍVEL 2 · ESTÁGIO',
};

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
    <div className="app-shell operations-shell">
      <aside className="sidebar">
        <a className="brand" href="#inicio" onClick={(event) => { event.preventDefault(); setActiveArea('inicio'); }}>
          <span className="brand-mark"><Scale size={24}/><i>TD</i></span>
          <span className="brand-wordmark"><b>TRIBUNAL</b><small>DOS BÃO · ARQUIVO CENTRAL</small></span>
        </a>
        <div className="identity-slip"><span>IDENTIFICAÇÃO DO ARQUIVO</span><strong>TD<span>—</span>001 <small>BR</small></strong><i>ACESSO RESERVADO</i></div>
        <div className="side-label"><span>01</span> SETORES DO TRIBUNAL</div>
        <nav aria-label="Setores do tribunal">
          <button className={activeArea === 'inicio' ? 'active' : ''} onClick={() => setActiveArea('inicio')}><LayoutDashboard size={17}/><span>Sala de operações</span><small>01</small></button>
          <button className={activeArea === 'plantao' ? 'active' : ''} onClick={() => setActiveArea('plantao')}><Radio size={17}/><span>Plantão dos Bão</span><small>AO VIVO</small></button>
          <button className={activeArea === 'grupos' ? 'active' : ''} onClick={() => setActiveArea('grupos')}><Archive size={17}/><span>Arquivos de grupo</span><small>{number(data.stats.groups)}</small></button>
          <button className={activeArea === 'dossies' ? 'active' : ''} onClick={() => setActiveArea('dossies')}><Fingerprint size={17}/><span>Dossiês pessoais</span><small>{number(data.stats.dossiers)}</small></button>
          <button className={activeArea === 'galeria' ? 'active' : ''} onClick={() => setActiveArea('galeria')}><Camera size={17}/><span>Sala de evidências</span><small>04</small></button>
          <button className={activeArea === 'ranking' ? 'active' : ''} onClick={() => setActiveArea('ranking')}><ShieldAlert size={17}/><span>Procurados do mês</span><small>05</small></button>
          {isAdmin && <button className={activeArea === 'importacao' ? 'active' : ''} onClick={() => setActiveArea('importacao')}><FileStack size={17}/><span>Entrada de provas</span><small>ADM</small></button>}
          <button className={activeArea === 'regras' ? 'active' : ''} onClick={() => setActiveArea('regras')}><BookOpenCheck size={17}/><span>Protocolo interno</span><small>06</small></button>
        </nav>
        <div className="sidebar-spacer"/>
        <div className="sidebar-case-note"><div className="case-note-top"><Radio size={14}/><span>LINHA SEGURA</span><i/></div><strong>O arquivo não esquece.</strong><p>Histórias preservadas. Julgamentos fictícios. Amizade de verdade.</p></div>
        <div className="sidebar-footer"><span>TRIBUNAL DOS BÃO</span><span>EDIÇÃO 01 <i>·</i> BR</span></div>
      </aside>

      <main id="inicio" className="main-content">
        <header className="topbar">
          <div className="topbar-context"><span className="topbar-overline">SEDE · ARQUIVO CENTRAL</span><div className="breadcrumb"><span>TRIBUNAL</span><i>/</i>{({inicio:'SALA DE OPERAÇÕES',plantao:'PLANTÃO DOS BÃO',grupos:'ARQUIVOS DE GRUPO',dossies:'DOSSIÊS PESSOAIS',galeria:'SALA DE EVIDÊNCIAS',ranking:'PROCURADOS DO MÊS',importacao:'ENTRADA DE PROVAS',regras:'PROTOCOLO INTERNO'})[activeArea]}</div></div>
          <div className="topbar-right"><span className="secure-status"><i/>{dataError ? 'SINAL INTERROMPIDO' : loading ? 'SINCRONIZANDO' : 'CANAL SEGURO'}</span><span className="session-chip"><span className="session-avatar">{(email || '?').slice(0,1).toUpperCase()}</span><span><b>{isAdmin ? 'ADMINISTRADOR' : 'CONSULTA'}</b><small>{email}</small></span></span><button className="signout-button" type="button" onClick={onSignOut} aria-label="Sair da sessão"><LogOut size={16}/><span>SAIR</span></button></div>
        </header>

        {activeArea === 'inicio' && <section className="operations-dashboard page-enter">
          {dataError && <div className="data-alert" role="alert"><strong>Falha ao consultar o acervo.</strong><span>{dataError}</span><button type="button" onClick={() => loadDashboard({ silent: true })}>TENTAR NOVAMENTE</button></div>}
          <div className="control-room-hero">
            <div className="hero-backprint">CENTRAL<br/>TD—001</div>
            <div className="hero-main-copy">
              <div className="eyebrow docket-eyebrow"><span className="record-dot"/> CENTRAL DE OPERAÇÕES <i>·</i> ACESSO RESTRITO</div>
              <div className="hero-kicker"><span>RELATÓRIO DE INTELIGÊNCIA</span><span>TRIBUNAL · BR</span></div>
              <h1>O grupo fala.<br/><em>O arquivo registra.</em></h1>
              <p>Conversas, histórias e provas reunidas em um só lugar. Entre por sua conta — aqui a memória do grupo tem ata, carimbo e um leve senso de justiça.</p>
              <div className="hero-actions"><button className="primary-command" type="button" onClick={() => setActiveArea('dossies')}><Fingerprint size={16}/> ABRIR DOSSIÊS <ChevronRight size={15}/></button><button className="secondary-command" type="button" onClick={() => setActiveArea('galeria')}><Camera size={16}/> VER EVIDÊNCIAS</button></div>
            </div>
            <aside className="command-file">
              <div className="command-file-head"><span><i/> ARQUIVO ATIVO</span><span>TD / CENTRAL</span></div>
              <div className="command-seal"><div className="seal-orbit seal-orbit-a"/><div className="seal-orbit seal-orbit-b"/><div className="seal-center"><Scale size={38}/><b>TD</b></div><span className="seal-word seal-word-top">TRIBUNAL DOS BÃO</span><span className="seal-word seal-word-bottom">ARQUIVO · RESERVADO</span></div>
              <div className="command-file-foot"><span>CLASSIFICAÇÃO</span><strong>CONFIDENCIAL <i>●</i></strong></div>
              <div className="stamp-overlap">USO INTERNO<br/>DOS BÃO</div>
            </aside>
            <div className="hero-bottomline"><span>O HUMOR É FICTÍCIO. A MEMÓRIA É NOSSA.</span><span>INTEGRIDADE DO ACERVO <b>●</b></span></div>
          </div>

          <div className="section-ruler"><span><b>01</b> LEITURA DO ACERVO</span><span className="ruler-line"/><span><Clock3 size={13}/> DADOS EM TEMPO REAL</span></div>
          <section className="metrics-board" aria-label="Indicadores do acervo">
            <article className="metric-tile"><div className="metric-visual"><MessageSquare size={17}/><span>REGISTRO</span></div><small>FALAS ARQUIVADAS</small><strong>{loading ? '—' : number(data.stats.messages)}</strong><span className="metric-caption">mensagens importadas</span><span className="metric-index">01</span></article>
            <article className="metric-tile"><div className="metric-visual"><Archive size={17}/><span>SETOR</span></div><small>GRUPOS NO ARQUIVO</small><strong>{loading ? '—' : number(data.stats.groups)}</strong><span className="metric-caption">fontes catalogadas</span><span className="metric-index">02</span></article>
            <article className="metric-tile"><div className="metric-visual"><Fingerprint size={17}/><span>IDENTIDADES</span></div><small>PARTICIPANTES</small><strong>{loading ? '—' : number(data.stats.members)}</strong><span className="metric-caption">nomes encontrados nos registros</span><span className="metric-index">03</span></article>
            <article className="metric-tile metric-tile-highlight"><div className="metric-visual"><FileWarning size={17}/><span>DOSSIÊ</span></div><small>PASTAS INDIVIDUAIS</small><strong>{loading ? '—' : number(data.stats.dossiers)}</strong><span className="metric-caption">fichas existentes no acervo</span><span className="metric-index">04</span></article>
          </section>

          <div className="dashboard-lower-grid">
            <section className="briefing-panel dossier-briefing">
              <div className="panel-heading"><div><div className="eyebrow">02 / IDENTIFICAÇÃO</div><h2>Prontuários em destaque</h2></div><button type="button" className="text-command" onClick={() => setActiveArea('dossies')}>VER TODOS <ArrowUpRight size={14}/></button></div>
              {loading ? <div className="empty-state"><LoaderCircle className="spin" size={18}/> INDEXANDO OS PRONTUÁRIOS...</div> : data.dossiers.length ? <div className="featured-dossier-list">{data.dossiers.slice(0,3).map((dossier,index) => <button className="featured-dossier" type="button" key={dossier.id} onClick={() => { setActiveArea('dossies'); openDossier(dossier); }}>
                <span className="featured-photo">{dossier.coverUrl ? <img src={dossier.coverUrl} alt=""/> : <Fingerprint size={27}/>}<i>#{String(index+1).padStart(2,'0')}</i></span>
                <span className="featured-person"><small>FICHA · {dossier.id.slice(0,8).toUpperCase()}</small><strong>{dossier.members?.display_name || dossier.title.replace('Dossiê — ','')}</strong><span>{dossier.verdict || 'VEREDITO EM REVISÃO'}</span></span>
                <span className="featured-status">{dossier.is_published ? 'PUBLICADO' : 'ACESSO INTERNO'}<ChevronRight size={15}/></span>
              </button>)}</div> : <div className="empty-state"><Fingerprint size={18}/> Nenhum dossiê cadastrado no banco.</div>}
            </section>
            <section className="briefing-panel group-briefing">
              <div className="panel-heading"><div><div className="eyebrow">03 / LINHAS DE ORIGEM</div><h2>Grupos catalogados</h2></div><button type="button" className="text-command" onClick={() => setActiveArea('grupos')}>ACESSAR <ArrowUpRight size={14}/></button></div>
              {loading ? <div className="empty-state"><LoaderCircle className="spin" size={18}/> LENDO OS ARQUIVOS...</div> : data.groups.length ? <div className="group-brief-list">{data.groups.slice(0,4).map((group,index) => <button className="group-brief-row" type="button" key={group.id} onClick={() => setActiveArea('grupos')}><span className="group-file-glyph"><Archive size={16}/></span><span className="group-brief-name"><small>FONTE {String(index+1).padStart(2,'0')}</small><strong>{group.name}</strong></span><span className="group-brief-count">{number(group.messageCount)} <small>MSG</small></span></button>)}</div> : <div className="empty-state"><Archive size={18}/> Nenhum grupo cadastrado no banco.</div>}
              <div className="panel-footnote"><Database size={13}/> INDICADORES CALCULADOS DOS REGISTROS REAIS</div>
            </section>
          </div>
          <footer className="dashboard-footer"><span>TRIBUNAL DOS BÃO <i>·</i> ARQUIVO VIVO</span><span>FICÇÃO NA ESTÉTICA. VERDADE NOS REGISTROS.</span></footer>
        </section>}

        {activeArea === 'plantao' && <BreakingNews />}

        {activeArea === 'grupos' && <section id="arquivos" className="area-page page-enter">
          <div className="area-masthead dossier-masthead group-masthead"><div className="masthead-sticker"><Archive size={20}/><span>ORIGINAIS<br/>PRESERVADOS</span></div><div className="eyebrow">SETOR 01 · REGISTROS DE ORIGEM</div><h1>Arquivos <em>de grupo</em></h1><p>Fontes originais que deram origem ao arquivo central. Cada conversa permanece vinculada ao seu grupo de origem.</p><div className="masthead-meta"><span>{number(data.stats.groups)} GRUPOS NO ACERVO</span><span>{number(data.stats.messages)} MENSAGENS REGISTRADAS</span></div></div>
          <div className="section-heading"><div><div className="eyebrow">CATÁLOGO DOCUMENTAL</div><h2>Os arquivos do caso</h2></div><button className="search-button" type="button" onClick={() => loadDashboard({ silent: true })} disabled={refreshing}>{refreshing ? <LoaderCircle className="spin" size={16}/> : <RefreshCw size={16}/>} {refreshing ? 'ATUALIZANDO' : 'ATUALIZAR ACERVO'}</button></div>
          {loading ? <div className="empty-state"><LoaderCircle className="spin" size={20}/> CONSULTANDO OS ARQUIVOS...</div> : data.groups.length === 0 ? <div className="empty-state">Nenhum grupo cadastrado no banco de dados.</div> : <div className="group-grid archive-group-grid">{data.groups.map((group,index) => <article className="group-card archive-group-card" key={group.id}><div className="group-card-label"><span><Archive size={15}/> CAIXA DE PROVAS</span><b>G-{String(index+1).padStart(3,'0')}</b></div><div className="group-monogram">{group.name.toLowerCase().includes('família') ? 'F' : 'S'}</div><div className="group-card-body"><div className="eyebrow">ARQUIVO ORIGINAL</div><h3>{group.name}</h3><p>{group.description || 'Grupo cadastrado no acervo oficial.'}</p></div><div className="group-card-stats"><div><strong>{number(group.messageCount)}</strong><small>MENSAGENS</small></div><span className={group.messageCount > 0 ? 'imported' : 'soon'}><i/>{group.messageCount > 0 ? 'IMPORTADO' : 'AGUARDANDO'}</span></div>{group.source_file_name && <small className="source-file">ORIGEM: {group.source_file_name}</small>}<div className="card-corner-mark">TD · REGISTRO</div></article>)}</div>}
        </section>}

        {isAdmin && activeArea === 'importacao' && <section className="area-page page-enter"><div className="area-masthead"><div className="eyebrow">SETOR 06 · ADMISSÃO DE DOCUMENTOS</div><h1>Entrada de <em>provas.</em></h1><p>Importação administrativa de conversas originais. A lógica de deduplicação, processamento e gravação permanece inalterada.</p></div><Importer onImported={() => loadDashboard({ silent: true })}/></section>}

        {activeArea === 'dossies' && <section id="dossies" className="section area-page dossier-room page-enter">
          <div className="area-masthead dossier-masthead"><div className="masthead-sticker"><Fingerprint size={22}/><span>FICHA<br/>INDIVIDUAL</span></div><div className="eyebrow">SETOR 02 · PRONTUÁRIOS DO ARQUIVO</div><h1>O que dizem <em>os autos?</em></h1><p>Registros e histórias preservados dos participantes. A estética é de investigação; o julgamento é brincadeira entre amigos.</p><div className="masthead-meta"><span>{loading ? '—' : number(data.stats.members)} IDENTIDADES NO ARQUIVO</span><span>{number(data.stats.dossiers)} DOSSIÊS REGISTRADOS</span></div><div className="byline">REGISTRO LÚDICO <strong>·</strong> DADOS ORIGINAIS DO ACERVO</div></div>
          {!selectedDossier ? <>
            <div className="section-heading dossier-heading"><div><div className="eyebrow">FICHÁRIO · ACESSO INTERNO</div><h2>Prontuários individuais</h2></div><span className="coming"><LockKeyhole size={12}/> {number(data.dossiers.filter((item) => !item.is_published).length)} RESTRITOS</span></div>
            <div className="dossier-tools"><p className="section-intro">Abra uma ficha para consultar evidências selecionadas e as 50 mensagens mais recentes vinculadas ao participante.</p><label className="dossier-search"><Search size={17}/><input value={dossierSearch} onChange={(event) => setDossierSearch(event.target.value)} placeholder="Localizar registro por nome..."/><kbd>BUSCA</kbd></label></div>
            {loading ? <div className="empty-state"><LoaderCircle className="spin" size={20}/> INDEXANDO PRONTUÁRIOS...</div> : data.dossiers.length === 0 ? <div className="empty-state">Nenhum dossiê cadastrado.</div> : data.dossiers.filter((dossier) => (dossier.members?.display_name || dossier.title).toLowerCase().includes(dossierSearch.toLowerCase())).length === 0 ? <div className="empty-state">Nenhum registro corresponde a essa busca.</div> : <div className="mugshot-grid">{data.dossiers.filter((dossier) => (dossier.members?.display_name || dossier.title).toLowerCase().includes(dossierSearch.toLowerCase())).map((dossier,index) => <button className="mugshot-file" key={dossier.id} type="button" onClick={() => openDossier(dossier)}>
              <div className="mugshot-file-top"><span>FICHA DE IDENTIFICAÇÃO</span><span>TD—{dossier.id.slice(0,6).toUpperCase()}</span></div>
              <div className="mugshot-photo-wrap">{dossier.coverUrl ? <img className="mugshot-photo" src={dossier.coverUrl} alt={`Retrato de ${dossier.members?.display_name || dossier.title}`}/> : <div className="mugshot-placeholder"><Fingerprint size={46}/><span>SEM FOTOGRAFIA<br/>NO ACERVO</span></div>}<div className="mugshot-overlay-lines"/><div className="mugshot-photo-caption"><span>REGISTRO LÚDICO</span><b>#{String(index+1).padStart(3,'0')}</b></div><span className="mugshot-stamp">{dossier.is_published ? 'PUBLICADO' : 'ACESSO INTERNO'}</span></div>
              <div className="mugshot-details"><div className="mugshot-name-row"><div><small>NOME NO ARQUIVO</small><strong>{dossier.members?.display_name || dossier.title.replace('Dossiê — ','')}</strong></div><ChevronRight size={17}/></div><p>{dossier.summary || 'Registro individual do acervo.'}</p><div className="mugshot-record-grid"><span><small>VEREDITO</small><b>{dossier.verdict || 'NÃO DEFINIDO'}</b></span><span><small>ÍNDICE DE ZOEIRA</small><b>{dossierIndex[dossier.title] || 'EM ANÁLISE'}</b></span></div></div>
              <div className="mugshot-file-foot"><span><ScanLine size={12}/> DOSSIÊ · {dossier.id.slice(0,8).toUpperCase()}</span><span>ABRIR FICHA <ArrowUpRight size={12}/></span></div>
            </button>)}</div>}
          </> : <>
            <button className="profile-back" type="button" onClick={() => {setSelectedDossier(null);setProfileTab('evidencias');}}><ChevronRight size={14}/> VOLTAR AO FICHÁRIO</button>
            <div className="booking-record">
              <div className="booking-record-bar"><span><i/> FICHA INDIVIDUAL · ACESSO RESERVADO</span><span>REGISTRO TD—{selectedDossier.id.slice(0,8).toUpperCase()}</span></div>
              <div className="booking-record-body"><div className="booking-photo-panel"><div className="booking-photo-label"><span>IDENTIFICAÇÃO</span><span>01 / 01</span></div><div className="booking-photo-frame">{selectedDossier.coverUrl ? <img src={selectedDossier.coverUrl} alt={`Retrato de ${selectedDossier.members?.display_name || selectedDossier.title}`}/> : <div className="mugshot-placeholder"><Fingerprint size={54}/><span>RETRATO NÃO<br/>CADASTRADO</span></div>}<div className="photo-measure">TD · {selectedDossier.id.slice(0,6).toUpperCase()}</div></div><span className="booking-photo-disclaimer">PRONTUÁRIO FICTÍCIO · BRINCADEIRA ENTRE AMIGOS</span></div>
                <div className="booking-profile"><div className="eyebrow">ARQUIVO CENTRAL <i>·</i> DOSSIÊ DE PARTICIPANTE</div><div className="profile-kicker">IDENTIFICAÇÃO DO REGISTRO</div><h2>{selectedDossier.members?.display_name || selectedDossier.title}</h2><p>{selectedDossier.summary?.split('\n')[0] || 'Registro individual do acervo.'}</p><div className="booking-status-row"><span className={selectedDossier.is_published ? 'status-tag published' : 'status-tag restricted'}><i/>{selectedDossier.is_published ? 'PUBLICADO' : 'ACESSO INTERNO'}</span><span className="status-tag"><Shield size={12}/>{selectedDossier.verdict || 'VEREDITO EM REVISÃO'}</span></div><div className="booking-facts"><span><small>REGISTRO</small><b>TD—{selectedDossier.id.slice(0,8).toUpperCase()}</b></span><span><small>ÍNDICE DE ZOEIRA</small><b>{dossierIndex[selectedDossier.title] || 'EM ANÁLISE'}</b></span><span><small>PARTICIPANTE</small><b>{selectedDossier.members?.display_name || 'Não identificado'}</b></span></div><div className="booking-watermark">ARQUIVO<br/>CENTRAL</div></div>
              </div><div className="booking-record-foot"><span>DOCUMENTO DE CARÁTER LÚDICO</span><span>FATOS E MÉTRICAS VINCULADOS AOS REGISTROS REAIS</span></div>
            </div>
            {(() => { const editorial = dossierEditorial[selectedDossier.title] || null; return <section className="profile-roast-feature" aria-labelledby="profile-roast-title"><div className="profile-roast-top"><span><Gavel size={15}/> PARECER EXCLUSIVO DO BIROBIRO</span><span>TD · ANÁLISE EDITORIAL</span></div><div className="profile-roast-heading"><div><span className="profile-roast-kicker">{editorial?.role || 'PERSONALIDADE SOB INVESTIGAÇÃO'}</span><h2 id="profile-roast-title">A ficha caiu.</h2></div><span className="profile-roast-stamp">SEM<br/>ANISTIA</span></div><p className="profile-roast-copy">{editorial?.roast || selectedDossier.summary || 'O Birobiro ainda está reunindo material para este parecer.'}</p>{editorial?.quote && <blockquote className="profile-roast-quote">“{editorial.quote}”<small>{editorial.date}</small></blockquote>}<div className="profile-roast-footer"><span>VEREDITO DO BIROBIRO</span><strong>{selectedDossier.verdict || 'VEREDITO EM REVISÃO'}</strong><small>Roast fictício, baseado no folclore e nos registros do grupo. A amizade sobrevive por conta e risco dos envolvidos.</small></div></section>; })()}
            <div className="profile-tabs" role="tablist" aria-label="Seções do dossiê"><button className={profileTab==='evidencias'?'active':''} onClick={()=>setProfileTab('evidencias')} type="button"><FileWarning size={15}/> Evidências <span>{profileData.evidence.length}</span></button><button className={profileTab==='mensagens'?'active':''} onClick={()=>setProfileTab('mensagens')} type="button"><MessageSquare size={15}/> Histórico <span>{profileData.messages.length}</span></button><button className={profileTab==='ficha'?'active':''} onClick={()=>setProfileTab('ficha')} type="button"><ClipboardList size={15}/> Ficha editorial</button><button className={profileTab==='galeria'?'active':''} onClick={()=>setProfileTab('galeria')} type="button"><Camera size={15}/> Fotos <span>+</span></button></div>
            {profileError && <div className="data-alert" role="alert"><strong>Falha ao carregar o perfil.</strong><span>{profileError}</span></div>}
            {profileLoading ? <div className="empty-state"><LoaderCircle className="spin" size={20}/> CONSULTANDO O PRONTUÁRIO...</div> : <>
              <div className={`profile-section ${profileTab==='evidencias'?'tab-visible':'tab-hidden'}`}><div className="section-heading"><div><div className="eyebrow">PROVAS SELECIONADAS · REGISTRO 01</div><h2>Evidências do dossiê</h2></div><span className="coming">{profileData.evidence.length} REGISTROS</span></div>{profileData.evidence.length ? <div className="evidence-list">{profileData.evidence.map((item,index) => <article className="evidence-card" key={item.id}><div className="evidence-card-top"><span><FileWarning size={14}/> EVIDÊNCIA #{String(index+1).padStart(3,'0')}</span><span>TD / DOC</span></div><blockquote>“{item.quote || item.messages?.body || 'Registro sem transcrição textual.'}”</blockquote>{item.commentary && <p>{item.commentary}</p>}<small><Clock3 size={12}/>{item.messages?.sent_at ? new Date(item.messages.sent_at).toLocaleString('pt-BR') : 'Data não informada'} · {item.messages?.chat_groups?.name || 'Grupo não identificado'}</small></article>)}</div> : <div className="empty-state">Nenhuma evidência selecionada para este dossiê ainda.</div>}</div>
              <div className={`profile-section ${profileTab==='mensagens'?'tab-visible':'tab-hidden'}`}><div className="section-heading"><div><div className="eyebrow">TRANSCRIÇÕES INDEXADAS · ATÉ 50</div><h2>Histórico de mensagens</h2></div><span className="coming">FONTE ORIGINAL</span></div>{profileData.messages.length ? <div className="message-history">{profileData.messages.map((message,index) => <article className="message-row" key={message.id}><span className="message-index">{String(index+1).padStart(2,'0')}</span><div className="message-row-content"><div className="message-meta"><strong>{message.sender_name_original}</strong><span>{new Date(message.sent_at).toLocaleString('pt-BR')} · {message.chat_groups?.name || 'Grupo'}</span></div><p>{message.body}</p>{message.message_type !== 'text' && <small className="message-type">{message.message_type.toUpperCase()}</small>}</div></article>)}</div> : <div className="empty-state">Nenhuma mensagem vinculada a este participante.</div>}</div>
              <div className={`profile-section ${profileTab==='galeria'?'tab-visible':'tab-hidden'}`}><Gallery isAdmin={isAdmin} memberId={selectedDossier.member_id}/></div>
              <div className={`profile-section editorial-sheet ${profileTab==='ficha'?'tab-visible':'tab-hidden'}`}>{(() => { const editorial = dossierEditorial[selectedDossier.title] || null; return <><div className="eyebrow">FICHA EDITORIAL · PERFIL DO CIDADÃO</div><div className="dossier-editorial-head"><div><span className="dossier-editorial-role">{editorial?.role || 'Participante do arquivo'}</span><h2>{editorial?.alias || selectedDossier.members?.display_name || selectedDossier.title}</h2></div><span className="dossier-editorial-seal">TD<br/>DOSSIÊ</span></div><p className="dossier-editorial-roast">{editorial?.roast || selectedDossier.summary || 'Registro individual em preparação editorial.'}</p>{editorial?.quote && <blockquote className="dossier-editorial-quote">“{editorial.quote}”<small>{editorial.date}</small></blockquote>}{editorial?.tags?.length > 0 && <div className="dossier-editorial-tags">{editorial.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}<div className="editorial-facts"><span><b>{number(profileData.stats.totalMessages)}</b> mensagens no acervo</span><span><b>{number(profileData.evidence.length)}</b> evidências selecionadas</span><span><b>{profileData.stats.firstMessageAt ? new Date(profileData.stats.firstMessageAt).toLocaleDateString('pt-BR') : '—'}</b> primeiro registro</span><span><b>{profileData.stats.lastMessageAt ? new Date(profileData.stats.lastMessageAt).toLocaleDateString('pt-BR') : '—'}</b> registro mais recente</span><span><b>{selectedDossier.is_published ? 'Sim' : 'Não'}</b> publicação pública</span></div><div className="editorial-note"><strong>Veredito do Birobiro</strong><p>{selectedDossier.verdict || 'Veredito em revisão.'} Índice de zoeira: {dossierIndex[selectedDossier.title] || 'Em análise'}. Classificação fictícia, criada para a brincadeira entre amigos.</p></div><div className="editorial-note"><strong>Critério editorial</strong><p>Perfil humorístico baseado no relatório editorial e em episódios registrados no histórico. As métricas são atualizadas a partir do banco; aliases e identificadores alternativos não são fundidos sem confirmação. As mensagens exibidas na aba Histórico são as 50 mais recentes. O conteúdo de mídias não transcritas não foi presumido.</p></div></>; })()}</div>
            </>}
          </>}
        </section>}

        {activeArea === 'galeria' && <section className="area-page page-enter"><Gallery isAdmin={isAdmin}/></section>}

        {activeArea === 'ranking' && <section id="ranking" className="section ranking-section area-page page-enter"><div className="area-masthead wanted-masthead"><div className="masthead-sticker wanted-sticker"><ShieldAlert size={21}/><span>QUADRO<br/>DE HONRA</span></div><div className="eyebrow">SETOR 05 · PLACAR DOCUMENTAL</div><h1>Procurados <em>do mês.</em></h1><p>Classificações calculadas a partir dos registros importados. A estética é de cartaz policial; os números são métricas de atividade, nunca julgamentos sobre as pessoas.</p><div className="masthead-meta"><span>{number(data.rankings.length)} CATEGORIAS</span><span>FONTE · MENSAGENS IMPORTADAS</span></div></div><div className="section-heading"><div><div className="eyebrow">RANKING DE ATIVIDADE</div><h2>Quadro de classificação</h2></div><span className="coming"><Activity size={12}/> DADOS DO ACERVO</span></div><p className="section-intro">Cada categoria preserva a classificação e o critério cadastrados. O pódio destaca apenas as posições realmente retornadas pelo banco.</p>{loading ? <div className="empty-state"><LoaderCircle className="spin" size={20}/> CALCULANDO OS RANKINGS...</div> : data.rankings.length === 0 ? <div className="empty-state">Nenhuma categoria cadastrada.</div> : <div className="ranking-categories">{data.rankings.map((category) => <article className="ranking-category" key={category.id}><div className="ranking-category-heading"><div><span className="ranking-category-index"><Trophy size={14}/> CATEGORIA REGISTRADA</span><h3>{category.name}</h3><p>{category.description}</p></div><span>{category.scoring_label}</span></div>{category.entries.length > 0 && <div className="ranking-podium">{category.entries.slice(0,3).map((entry) => <div className={`podium-card podium-place-${entry.position}`} key={entry.position}><div className="wanted-photo">{entry.members?.display_name ? <span>{entry.members.display_name.trim().split(/\s+/).slice(0,2).map(part => part[0]).join('').toUpperCase()}</span> : <Fingerprint size={28}/>}<i>{String(entry.position).padStart(2,'0')}</i><b>FICHA</b></div><small>POSIÇÃO {String(entry.position).padStart(2,'0')}</small><strong>{entry.members?.display_name || 'Participante não identificado'}</strong><span className="podium-score">{number(Number(entry.score))} <i>·</i> PONTOS</span>{entry.note && <p>{entry.note}</p>}<div className="wanted-stamp">NO ARQUIVO</div></div>)}</div>}{category.entries.length > 3 && <div className="rank-list">{category.entries.slice(3,10).map((entry) => <div className="rank-row" key={entry.position}><b>{String(entry.position).padStart(2,'0')}</b><div><strong>{entry.members?.display_name || 'Participante não identificado'}</strong><small>{entry.note}</small></div><span>{number(Number(entry.score))}</span></div>)}</div>}{!category.entries.length && <div className="empty-state">Ainda não há posições cadastradas nesta categoria.</div>}</article>)}</div>}</section>}

        {activeArea === 'regras' && <section id="regras" className="notice area-page page-enter protocol-page"><div className="protocol-seal"><LockKeyhole size={25}/></div><div><div className="eyebrow">SETOR 07 · CÓDIGO DE CONDUTA</div><strong>O arquivo é brincadeira. A integridade, não.</strong><p>Os dossiês e rankings são construídos a partir das mensagens originais. Nenhuma fala, data ou acontecimento é inventado. A estética policial é fictícia e não representa acusação real. O acesso público depende da revisão de privacidade.</p><div className="protocol-signature"><span>PROTOCOLO TD—001</span><span>REGISTROS PRESERVADOS <BadgeCheck size={14}/></span></div></div></section>}
        {activeArea !== 'inicio' && <footer className="area-footer"><span>© 2026 TRIBUNAL DOS BÃO <i>·</i> ARQUIVO CENTRAL</span><span>ESTÉTICA FICTÍCIA <i>·</i> DADOS DO ACERVO</span></footer>}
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
