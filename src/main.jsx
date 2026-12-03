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
const Importer = React.lazy(() => import('./components/Importer'));
const Gallery = React.lazy(() => import('./components/Gallery'));
const BreakingNews = React.lazy(() => import('./components/BreakingNews'));
import './styles.css';

const ADMIN_EMAIL = 'du1000bauer@gmail.com';

const number = (value) => new Intl.NumberFormat('pt-BR').format(value ?? 0);

const dossierEditorial = {
  'Dossiê — Vinicius Martinez': {
    alias:'Vinee Primo', role:'A usina de comunicação da diretoria',
    roast:"O maior produtor de mensagens do acervo e o único homem capaz de transformar “tô chegando” numa série documental de três temporadas. Às 19h está saindo; às 22h ainda está negociando com o chuveiro, com o trânsito e com a própria vontade. Defende a Verve como se tivesse participação acionária e administra o grupo como presidente de uma república com 14 cidadãos, 19 crises e zero pontualidade. A SaborosaMente entrega marmita; Vinee entrega previsão de chegada — e nem essa previsão tem compromisso com a realidade. E o arquivo ainda entrega um detalhe: Vinee não se limita a organizar o presente; ele faz curadoria do passado. Recupera ranking, lista de convidados, escala de pagamentos e até comunicado antigo como se estivesse montando uma retrospectiva oficial da República dos Bão. A cada evento, nasce uma nova planilha moral: quem pagou, quem confirmou, quem apareceu, quem sumiu e quem precisa explicar por que foi embora antes do encerramento. Em 2024, já havia ranking descrevendo playlist, banheiro e presença até o fim; em 2025 e 2026, a máquina de eventos continuou rodando com listas, votações e rateios. Aparentemente, descansar é uma atividade que precisa ser aprovada em assembleia. O grupo tem um administrador informal, mas o administrador também é réu frequente da própria pauta. Isso é eficiência circular: ele convoca a reunião, redige a ata e depois precisa responder às acusações que surgiram durante a reunião.",
    quote:'Mano mas eu curti a Vervezinha', date:'25/05/2024 · defesa pública da Verve',
    tags:['volume industrial','diretoria informal','defesa de produto']
  },
  'Dossiê — Zigue': {
    alias:'Eric Gabriel Nalevaia', role:'O fisioterapeuta do caos',
    roast:"Fisioterapeuta durante o dia, especialista em lesões na própria reputação durante a noite. Quando a piada não funciona, Zigue não assume o fracasso: abre uma operação de apagamento de vestígios e deixa o grupo fazendo perícia nos prints. O próprio arquivo registra o laudo “Tentei fazer graça”, confissão rara de quem conseguiu transformar uma mensagem ruim em patrimônio histórico. Se existisse campeonato de justificar piada sem graça, chegaria à final — e depois apagaria o resultado. O lado mais curioso é que sua vocação de organizador não aparece só em festas grandes. Até uma mudança de casa vira convocação comunitária, com café e cuque como contrapartida pelo serviço braçal. É a primeira vez que uma operação de mudança parece ter buffet de evento e cronograma de confraternização. O acervo também mostra o sujeito distribuindo ofertas, cupons e produtos, como se o grupo fosse simultaneamente lista de convidados, equipe de apoio e canal de afiliados. A conclusão é que Zigue tem três modos: produtor de evento, comerciante de oportunidade e réu de uma piada que ele mesmo tentou apagar. Quando manda “atenção grupo”, ninguém sabe se vem uma programação, um orçamento, uma promoção ou um pedido para carregar geladeira. Só se sabe que virá em vários parágrafos.",
    quote:'Tentei fazer graça', date:'04/07/2025 · transparência humorística',
    tags:['argumentação','ranking','autocrítica documentada']
  },
  'Dossiê — Muziol': {
    alias:'Lucas Muziol', role:'O ministro do ranking',
    roast:"Lucas não participa de um rolê: ele instaura um processo administrativo sobre ele. Criou ranking, comissão, critérios, posições e uma burocracia tão robusta que até o IBGE pediria ajuda para entender quem é cuiudo. Fiscaliza horário de almoço, comportamento e desempenho dos outros como se o grupo fosse uma repartição pública e ele tivesse estabilidade vitalícia. O homem não chama os amigos para sair; convoca uma sessão extraordinária com pauta, ata e possibilidade de recurso. O mais impressionante é que o sistema de pontuação consegue ser contraditório e ainda assim manter autoridade. O primeiro lugar nem sempre vence, o último pode ser procurado, o ausente recebe uma lanterna e o sujeito que compareceu pode perder posição porque foi embora cedo. Não é ranking: é uma mistura de reality show, tribunal desportivo e auditoria de comportamento. Lucas também documenta a própria atuação com a mesma generosidade que aplica aos outros, então a imparcialidade é sempre uma questão em aberto. Se o ranking fosse levado a sério, o autor teria que declarar conflito de interesses antes de publicar. Mas isso nunca vai acontecer porque, sem Muziol, o grupo teria que voltar a simplesmente lembrar o que aconteceu — e ninguém quer esse nível de responsabilidade.",
    quote:'Nem sempre as primeiras posições são as melhores.', date:'11/11/2024 · filosofia oficial do ranking',
    tags:['presidência da diretoria','auditoria de rolê','burocracia esportiva']
  },
  'Dossiê — Edu Muehlbauer': {
    alias:'Eduardo Muehlbauer', role:'O gerente de crise do Kwid',
    roast:"Conseguiu transformar um Renault Kwid num universo cinematográfico: apelido, inauguração, sapatinho e temporadas suficientes para a Netflix pedir os direitos. No Rancho, depois de uma noite que virou patrimônio imaterial, a emergência era recuperar cobertor e travesseiro — prioridades de um sobrevivente que perdeu a batalha, mas não abre mão do enxoval. Negocia cada centavo como se estivesse adquirindo uma ilha. O Kwid é compacto; o tamanho do conteúdo que Edu tira dele é um problema de saúde pública. Existe ainda uma característica que atravessa o acervo: Edu é um homem de projetos paralelos. Se aparece um cooler, surge um anúncio; se existe uma festa, aparece uma lista de rateio; se há um Kwid, nasce uma mitologia; se alguém reclama de preço, começa uma negociação. O grupo já recebeu tabela de streaming, divulgação de IPTV, oferta de produto e organização de evento. É praticamente um catálogo de classificados com comentários sobre a vida amorosa do vendedor. E o Kwid continua sendo a obra-prima: um carro simples que ganhou nome, lore, episódios e tratamento de celebridade. Outros compram um veículo para ir do ponto A ao B. Edu comprou um universo narrativo com quatro rodas e manutenção pendente.",
    quote:'será que o seu Geraldo deixa ir lá buscar meu cobertor e os travesseiro?', date:'06/05/2024 · operação resgate do enxoval',
    tags:['Kwid heritage','logística do rolê','patrimônio têxtil']
  },
  'Dossiê — Allan Giordani': {
    alias:'Allan Giordani', role:'O convocador de reuniões presenciais',
    roast:"Allan descobriu o sonho de qualquer trabalhador: fazer o mínimo necessário para poder descansar em tempo integral. A rotina de entregas cedo e repouso depois parece menos um emprego e mais um programa experimental de aposentadoria aos vinte e poucos. Defendeu a liberdade dos solteiros até o amor aparecer e sequestrar o setor de eventos. Ainda transformou uma carteirinha em PDF numa operação logística para economizar meia-entrada. Allan não dá bolo: ele terceiriza a própria presença e manda a memória dos amigos no lugar. Allan também parece ter uma relação especial com a imagem pública dos Bão. O episódio dos Melhores Amigos mostra que a preocupação não era apenas com o conteúdo, mas com quem viu, quem comentou e como a reputação coletiva seria interpretada por terceiros. O Tribunal chama isso de gestão de crise reputacional com distribuição seletiva de stories. Já os conselhos pré-festa revelam um lado de coordenador de segurança que tenta evitar que o grupo ultrapasse o limite — missão ingrata quando os próprios integrantes tratam o limite como sugestão. Ele avisa, orienta e tenta preservar a dignidade da equipe; depois, inevitavelmente, vira parte do material que será analisado na próxima reunião. Allan é o fiscal que também precisa de fiscalização.",
    quote:'Vamos conversar de perto', date:'06/05/2024 · convocação nominal',
    tags:['comentarista','pós-jogo','reunião presencial']
  },
  'Dossiê — Amaro': {
    alias:'Gabriel Amaro', role:'O proprietário da sede não oficial',
    roast:"Gabriel transformou a Amaros House em território soberano e a própria opinião em decreto municipal. O famoso “vocês vão ter que me engolir” não foi convite: foi notificação extrajudicial de um proprietário que também se acha dono da calçada, do estacionamento e da resenha. Reclama do preço do chopp, fiscaliza os outros e distribui lição de moral — até alguém falar em bebida e a aposentadoria militar pedir exoneração. É o único anfitrião que consegue cobrar aluguel emocional de quem nem está na casa. O acervo ainda mostra Amaro exercendo funções de comunicador e tesoureiro: compartilha notícia local, anuncia encerramento, organiza cobrança e faz a prestação de contas chegar com um “hihihi” que não diminui o valor do Pix. Seu ranking de aniversário é uma peça de rara generosidade consigo mesmo: todo mundo termina em primeiro, mas cada um recebe uma observação individual que não deixa ninguém sair ileso. A casa é point, o grupo tem estatuto, a cobrança tem data e a opinião tem peso de decreto. A Amaros House parece funcionar como sede de governo, mas o orçamento é de churrasco e a oposição é qualquer um que sugira outro local. Amaro não precisa dominar o chat inteiro; basta controlar o endereço da próxima reunião.",
    quote:'Enquanto a amaros house for o point vcs vão ter que me engolir', date:'09/08/2024 · comunicado imobiliário',
    tags:['infraestrutura','anfitrião','sede da resenha']
  },
  'Dossiê — Vitinho': {
    alias:'Vitor Filipp ADV', role:'O reforço que já chegou avaliando a diretoria',
    roast:"Vitinho chegou com currículo, postura de advogado e energia de quem ainda acredita que existe ordem no mundo. O grupo tratou de fazer a audiência de custódia da compostura já na primeira temporada. Elogiou a diretoria Jim Carrey com a diplomacia de quem sabe que o ranking pode afetar a própria ficha. Tem futuro na advocacia: já aprendeu a sustentar uma tese improvável com cara séria enquanto todo mundo ao redor está rindo. Só falta descobrir que, neste tribunal, a defesa também vira prova. E o apelido ADV deixa tudo mais engraçado porque a linguagem do Tribunal tenta imitar um processo, enquanto o conteúdo parece ter sido produzido por testemunhas que estavam no local e não lembram de todos os detalhes. Vitinho tem o hábito de apresentar opinião como se estivesse sustentando tese, mas também sabe usar ironia curta e certeira, como quando manda o Muziol procurar um livro ou uma petição para conseguir o textão. A vida adulta aparece em forma de horário de trabalho, câmara para abrir cedo e conta para acertar depois de viver como dublê de rico. O problema é que, neste grupo, até uma declaração de responsabilidade pode ser usada como prova de que o sujeito está tentando parecer responsável. A defesa é técnica; o plenário é hostil.",
    quote:'parabéns diretoria Jim Carrey, ficou muito bão o ranking', date:'27/04/2026 · avaliação da diretoria',
    tags:['reforço','avaliação de gestão','ranking']
  },
  'Dossiê — Gustavinho': {
    alias:'Gustavinho', role:'O estreante que entrou mirando o pódio',
    roast:"Gustavinho chegou sem passar pela integração e foi direto disputar o troféu de funcionário do mês de uma empresa que não existe. Ainda estava aprendendo os nomes quando já aparecia em ranking, sinuca e Festival de Inverno. Tem confiança de atleta olímpico num ecossistema em que o maior evento esportivo é alguém acertar três bolas seguidas e exigir reconhecimento municipal. Não conhece todo mundo, mas já entendeu a regra: se tem classificação, ele quer pódio — mesmo que precise perguntar depois qual era a modalidade. Também existe um contraste entre o jeito de estreante e a rapidez com que o grupo o incorporou. Em pouco tempo, já estava nas listas de contribuição, nos rankings, nas brincadeiras de aniversário e nas análises pós-evento. O sujeito foi promovido de convidado a personagem recorrente sem passar pelo RH. O grupo até reconhece quando ele entrega um fim de semana forte, mas sempre encontra um “porém”: faltou sábado, alguém foi mais longe, a concorrência teve uma atuação fora da curva. É uma carreira esportiva em que a medalha de bronze pode ser excelente e, ao mesmo tempo, motivo para ouvir que faltou pouco. Gustavinho não precisa de técnico; precisa de um regulamento que não mude enquanto ele está jogando.",
    quote:'Gab e Gustavinho ganharam o ranking da noite', date:'07/07/2025 · Festival de Inverno',
    tags:['estreante de impacto','competitividade','pódio']
  },
  'Dossiê — Gabriel Muziol': {
    alias:'Gabriel Muziol', role:'O Zeus do Muzi Fest',
    roast:"Zeus do Muzi Fest: uma divindade reconhecida por uma comissão formada por amigos, provavelmente após votação realizada perto de uma caixa de som estourada. Ganhou título mitológico e agora carrega a responsabilidade de governar um Olimpo onde falta gelo, sobra copo descartável e alguém sempre pergunta quem vai buscar o carvão. A maior prova de poder talvez seja conseguir manter o título sem que confundam seu cadastro com o do Amaro. Até os deuses precisam de documentação em dia. A diferença entre Zeus e os demais é que o título veio com uma narrativa pronta. O ranking descreveu a atuação, atribuiu nota e deixou o apelido mitológico registrado. Isso significa que o Tribunal tem documento para sustentar a divindade, mas também tem poder para revogá-la. Uma noite ruim, uma derrota no truco ou uma saída antecipada podem transformar o Olimpo em condomínio sem síndico. Gabriel ainda divide o universo com Amaro, então a burocracia de identificação exige atenção: não basta ser deus, tem que preencher corretamente o cadastro. O Birobiro recomenda que Zeus mantenha o comportamento exemplar, porque a diretoria tem memória longa e não hesita em transformar qualquer deslize em edição especial do ranking.",
    quote:'famoso Zeus para os mais íntimos', date:'24/11/2025 · Ranking Muzi Fest',
    tags:['Zeus','Muzi Fest','mitologia própria']
  },
  'Dossiê — Schoffel': {
    alias:'Jean Schoffel', role:'O nome recorrente na lista de presença',
    roast:"Jean desenvolveu a tecnologia de presença por expectativa: avisa que está indo, pede localização, deixa todos aguardando e aparece com a frequência de um eclipse. Casou, viajou, formou família e ainda preserva o cargo de ausente oficial como se fosse patrimônio tombado. A diretoria já contabiliza sua presença antes do evento e abre sindicância depois do cancelamento. Jean não falta aos rolês; ele mantém o suspense. É praticamente uma notificação de “digitando...” que nunca vira mensagem. O detalhe mais cruel é que o próprio grupo já incorporou a ausência ao modo como fala dele. Não precisa explicar muito: “procura-se”, “capa de invisibilidade”, “falou que viria e não veio”. São expressões que se repetem e acabam virando uma identidade documental. Quando Jean finalmente aparece com notícias grandes, o grupo reage como quem recebeu atualização de um personagem que estava fora da temporada. Casamento, filho e viagem para neve são fatos relevantes; para os Bão, porém, a pergunta prática continua sendo se ele vai conseguir encaixar um churrasco na agenda. A vida adulta está avançando, mas a diretoria não pretende reconhecer esse argumento como justificativa automática. A presença é rara, o carinho permanece e a cobrança é eterna.",
    quote:null, date:null,
    tags:['elenco recorrente','presença sob auditoria','sócio honorário']
  },
  'Dossiê — Luca Raphael': {
    alias:'Luca Raphael', role:'O estreante com aniversário premiado',
    roast:"Luca descobriu uma modalidade inédita de ascensão social: fazer aniversário e sair com medalha. Enquanto os outros precisam acumular anos de vexame para subir no ranking, ele ofereceu bolo, infraestrutura e recebeu a terceira colocação. Empreendedorismo puro: transformou a própria festa em currículo e os convidados em avaliadores involuntários. Se continuar nessa estratégia, vai cobrar ingresso, vender pulseira VIP e chamar a taxa de serviço de contribuição espontânea para o ranking. A carreira de Luca no acervo também mostra que organizar evento é aceitar que a festa continua depois que os convidados vão embora. Primeiro vem a mudança de local, depois a lista, depois o rateio, depois o portão quebrado e finalmente o pedido de pagamento. O aniversário rendeu medalha, mas também deixou um custo de manutenção. É o pacote completo do anfitrião: marketing antes, operação durante e cobrança depois. A divulgação da loja dos velhos mostra que ele ainda sabe aproveitar o alcance do grupo para fortalecer o comércio familiar. Luca não precisa mandar 10 mil mensagens para ser lembrado; basta uma festa com alvará pendente e um portão de cem reais para garantir seu lugar no arquivo. O Tribunal recomenda incluir caução nos próximos eventos.",
    quote:'Vai ficar com a terceira colocação pelo excelente aniversário proporcionado', date:'07/03/2026 · Ranking Luca & Zigue Fest',
    tags:['estreante','aniversário premiado','registro alternativo não consolidado']
  },
  'Dossiê — Carlos Eduardo': {
    alias:'Carlos Eduardo', role:'O retorno triunfal',
    roast:"Carlos Eduardo é a prova viva de que consistência é opcional quando se tem timing. Participa, some, volta quando existe evento ou ranking e reaparece como personagem que a produção jurava ter encerrado na temporada anterior. Em 2026 voltou ao pódio sem precisar acompanhar cada capítulo da novela. Não precisa estar em todas as conversas: basta surgir na hora certa para a diretoria fingir que acompanhou sua trajetória desde o começo. O histórico de Carlos também tem um detalhe delicioso: ele não precisa escrever muito para entrar na história, porque o grupo faz o trabalho de contextualização por ele. Quando aparece, geralmente há uma referência a algum episódio que todo mundo conhece, ou uma felicitação que vem com uma alfinetada cuidadosamente embrulhada em carinho. A provocação sobre a décima namorada do Edu é exemplo perfeito: começa como parabéns e termina como auditoria de relacionamento. Em julho de 2025, ainda fez questão de lembrar o período considerado pelo ranking, demonstrando que acompanha as regras mesmo sem ser o responsável pela publicação. É o participante que pode passar um tempo fora do centro da conversa, mas não perde o fio da novela. O retorno nunca é silencioso: sempre tem alguém pronto para atualizar sua ficha.",
    quote:null, date:null,
    tags:['retorno registrado','presença em eventos','pódio']
  },
  'Dossiê — Monteiro': {
    alias:'Rafael Cardoso', role:'O participante de baixa exposição documental',
    roast:"Monteiro foi afastado da resenha por começar a namorar — decisão tão absurda que deveria ser investigada pela corregedoria do próprio grupo. Quando retornou, não veio de mãos vazias: trouxe galo sedoso, Stitch inflável e espírito de comerciante que enxerga oportunidade onde qualquer pessoa normal vê um anúncio aleatório. Enquanto os outros discutem quem é o mais cuiudo, Rafael está diversificando a carteira entre avicultura ornamental e entretenimento infantil. Não voltou para a resenha: voltou para abrir uma franquia. Há também um traço de comerciante que atravessa as aparições: o galo sedoso anunciado para retirada em Serra Alta não é só uma venda, é uma declaração de que qualquer mercado pode ser explorado se houver coragem suficiente para publicar no grupo. O Stitch inflável segue a mesma lógica: enquanto os demais pensam em bebida e música, Monteiro identifica uma oportunidade no entretenimento infantil. O histórico registra ainda que ele às vezes avisa com educação que não poderá comparecer ao evento, o que é quase uma prestação de contas diplomática depois de uma história de expulsão por namoro. Seu retorno ao grupo não veio com pedido de desculpas nem discurso de reintegração; veio com catálogo. É o único que parece ter entendido que a melhor forma de voltar à família é oferecer um produto que ninguém sabia que precisava.",
    quote:null, date:null,
    tags:['participação discreta','identidade alternativa não consolidada','baixo volume']
  },
  'Dossiê — Ziguinho': {
    alias:'Lucas Zig', role:'O Zigue em outra frequência',
    roast:"Lucas Zig, o Ziguinho, é a prova de que o Tribunal precisa de um setor de controle de homônimos. Já existe um Zigue ocupando espaço suficiente para justificar uma ala inteira, e agora temos uma segunda frequência com nome parecido e histórico próprio. Participa dos eventos e obriga a diretoria a escrever “não confundir” em letras garrafais. Seu maior legado até aqui foi fazer o banco de dados parecer mais organizado do que o grupo: pelo menos o banco sabe que são duas pessoas. Seu cronograma de julho de 2026 merece atenção especial: jogos de baralho por três horas, transmissão de futebol, costela em horário marcado e rolê logo depois. É uma programação com mais precisão que muito festival, e que cria um contraste engraçado com o caos habitual dos Bão. O evento tem abertura oficial, atividade, refeição e encerramento informal. O Muziol provavelmente gostaria de transformar isso em ranking e o Vinee pediria uma lista de presença. Ziguinho, portanto, conseguiu algo raro: organizar um dia com começo, meio e fim num grupo em que até “estou chegando” pode durar quatro horas. Só precisa garantir que, no próximo comunicado, o nome apareça completo para não confundirem a programação com a do outro Zig.",
    quote:null, date:null,
    tags:['elenco recorrente','presença em eventos','alias registrado']
  },
  'Dossiê — Iltinho': {
    alias:'Iltinho', role:'O recém-chegado com amostra ainda pequena',
    roast:"Iltinho chegou em 2026 e, antes de descobrir onde fica a cozinha, já estava envolvido em enquete, provocação e discussão de pênalti. É o estagiário que no primeiro dia recebe três formulários, uma sindicância e convite para uma confraternização que termina quando o comércio abre. A amostra ainda é pequena, então não vamos fabricar ficha — diferente do grupo, que condena primeiro e procura contexto depois. Por enquanto, sua maior imprudência foi entrar voluntariamente e continuar respondendo. O pouco que existe já mostra que ele entrou no vocabulário coletivo: aparece nas brincadeiras sobre o Edu, participa das felicitações, entra na provocação ao Muziol e ainda registra que os amigos mandaram mensagem formal para seu pai. Essa última ocorrência merece um capítulo próprio: quando a zoeira deixa de ser uma conversa entre adultos e chega ao núcleo familiar com linguagem formal, significa que o grupo encontrou uma nova fronteira para atravessar. Iltinho não tem milhares de mensagens para sustentar um perfil enciclopédico, então o Tribunal não vai preencher as lacunas com fanfic. A sentença é de recém-chegado: já está no meio da confusão, já conhece alguns códigos e ainda tem tempo para decidir se vai contribuir para o caos ou tentar sobreviver a ele.",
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


const dossierReports = {
  'Dossiê — Vinicius Martinez': {
    metrics:{total:11436,text:9867,other:1569,recent:2419,first:'23/06/2023',last:'01/12/2026',groups:2},
    themes:['comunicados e decisões coletivas','rankings e retrospectivas','listas, pagamentos e confirmações','organização de eventos e rateios'],
    pattern:'Centraliza a comunicação coletiva: convoca, organiza, cobra, confirma e registra. O grupo frequentemente funciona como extensão da sua mesa de operações.',
    incidents:['Comunicados formais de diretoria e decisões sobre a composição do grupo (2024).','Listas de presença, rateios e organização da Festa Junina 2026.','Defesa pública da Verve e participação recorrente nos rankings dos Bão.'],
    contradiction:'Exerce o papel de organizador e fiscal da presença, mas também vira personagem dos próprios rankings e cobranças de pontualidade.',
    reading:'O perfil mais associado à coordenação e à memória institucional do grupo. Sua marca é transformar uma combinação informal em procedimento oficial.',
    confidence:'Alta · volume elevado e ocorrências distribuídas por vários anos.'
  },
  'Dossiê — Zigue': {
    metrics:{total:9423,text:6976,other:2447,recent:1879,first:'07/04/2024',last:'01/12/2026',groups:2},
    themes:['produção e divulgação de eventos','comunicados operacionais e pedidos de ajuda','promoções, cupons e ofertas','humor autodepreciativo e justificativas'],
    pattern:'Atuação operacional e comunicativa: organiza eventos, detalha horários, orçamento, estrutura, tarefas e pedidos de colaboração.',
    incidents:['Comunicado do evento de setembro de 2025 com horário, local e instruções de entretenimento.','Orçamento e contribuição para atração musical em fevereiro de 2026.','Pedido de ajuda para mudança com café e cuque como contrapartida (agosto de 2026).','Registro próprio sobre tentativa de fazer graça, usado como referência recorrente na zoeira.'],
    contradiction:'É extremamente organizado ao preparar eventos, mas o próprio histórico também registra situações em que precisou explicar ou contextualizar uma piada que não funcionou.',
    reading:'Produtor de eventos do grupo: quando aparece com um comunicado, normalmente existe uma operação inteira por trás.',
    confidence:'Alta · volume elevado e exemplos em diferentes períodos.'
  },
  'Dossiê — Muziol': {
    metrics:{total:8096,text:5993,other:2103,recent:1892,first:'07/04/2024',last:'01/12/2026',groups:2},
    themes:['rankings e pontuações','regras, critérios e avaliações','relatos pós-evento','provocações e comentários sobre desempenho'],
    pattern:'Transforma acontecimentos em classificação: cria critérios, posições, comentários individuais e memória comparativa entre eventos.',
    incidents:['Rankings oficiais de 2024, 2025 e 2026.','Edições especiais do Festival de Inverno, Muzi Fest e Expo Rio Negrinho.','Autodescrições e avaliações dos demais no mesmo sistema de pontuação.'],
    contradiction:'É simultaneamente autor, avaliador e concorrente dos rankings que publica — conflito de interesses que o regulamento convenientemente não resolve.',
    reading:'O principal cronista competitivo do grupo. Sua contribuição é transformar a resenha em histórico, estatística e sentença pública.',
    confidence:'Alta · rankings extensos e recorrentes no acervo.'
  },
  'Dossiê — Edu Muehlbauer': {
    metrics:{total:6110,text:4438,other:1672,recent:1433,first:'07/04/2024',last:'01/12/2026',groups:2},
    themes:['projetos, vendas e divulgação','logística de encontros e rateios','folclore do Kwid e do Rancho','promoções, links e oportunidades'],
    pattern:'Alterna entre divulgação comercial, organização prática e protagonismo em histórias que viram folclore interno.',
    incidents:['Tabela de ofertas de streaming e IPTV compartilhada em abril de 2026.','Divulgação de produtos e promoções com links e cupons.','Participação na organização do rateio da Festa Junina 2026.','Registro sobre buscar cobertor e travesseiros após o episódio do Rancho.'],
    contradiction:'O perfil empreendedor que oferece solução para tudo também acumula histórias em que a prioridade é resolver uma pendência muito específica — como recuperar o enxoval.',
    reading:'O comerciante de oportunidades e protagonista de narrativas paralelas. O Kwid, as promoções e os episódios do Rancho formam parte do seu folclore documentado.',
    confidence:'Alta · volume elevado e múltiplos tipos de ocorrência.'
  },
  'Dossiê — Allan Giordani': {
    metrics:{total:5654,text:4796,other:858,recent:122,first:'07/04/2024',last:'01/12/2026',groups:1},
    themes:['reputação e repercussão social','orientações de segurança nos eventos','convites e logística de excursões','comentários e felicitações aos integrantes'],
    pattern:'Comenta, orienta e tenta administrar consequências sociais dos rolês. Aparece como organizador pontual e fiscal informal de comportamento.',
    incidents:['Mensagem sobre repercussão de publicações nos Melhores Amigos (agosto de 2024).','Oferta de vaga de última hora para excursão a Barretos (agosto de 2024).','Aviso para que o grupo escutasse quem dissesse estar passando do ponto (setembro de 2024).','Convocação para conversa presencial em maio de 2024.'],
    contradiction:'Tenta preservar a reputação e a segurança do grupo, mas participa do mesmo ambiente de resenha que produz os episódios que depois precisam ser explicados.',
    reading:'O fiscal de danos colaterais: observa o que pode dar errado, avisa os envolvidos e ainda acaba dentro do relatório.',
    confidence:'Alta · mensagens longas e episódios identificáveis.'
  },
  'Dossiê — Amaro': {
    metrics:{total:5000,text:3747,other:1253,recent:778,first:'07/04/2024',last:'29/11/2026',groups:1},
    themes:['regras e decisões do grupo','Amaros House e encontros','rankings e brincadeiras coletivas','notícias locais e despesas de eventos'],
    pattern:'Exerce influência por meio da sede dos encontros, das regras coletivas e de comunicados objetivos sobre a vida do grupo.',
    incidents:['Comunicado de maio de 2024 defendendo regras rígidas para integrantes que começassem a namorar.','Referências à Amaros House como ponto de encontro.','Ranking de aniversário em que distribuiu posições iguais e comentários individuais.','Compartilhamento de notícias locais e cobranças de despesas de eventos.'],
    contradiction:'Defende regras acima dos indivíduos, mas também participa da elaboração das regras e dos rankings em que aparece como personagem.',
    reading:'Anfitrião com vocação institucional: controla parte da infraestrutura social e faz a opinião pesar como decreto.',
    confidence:'Média · ocorrências bem marcantes, com menor diversidade de mensagens longas.'
  },
  'Dossiê — Vitinho': {
    pattern:'Participação opinativa, com linguagem jurídica, ironia e envolvimento em discussões sobre eventos e critérios de avaliação.',
    incidents:['Convites para racha e acerto de despesas após fim de semana descrito como vida de “dublê de rico” (dezembro de 2025).','Participação nas discussões de classificação cuiudo/macío.','Provocação a Muziol sobre textão, livro e petição (novembro de 2026).','Comentários sobre compromissos profissionais e organização de horários.'],
    contradiction:'A postura de advogado contrasta com o ambiente informal em que suas opiniões são julgadas por amigos que atuam como júri, acusação e torcida ao mesmo tempo.',
    reading:'O debatedor do plenário: sustenta posição, rebate provocações e não deixa passar uma oportunidade de ironia.',
    confidence:'Média · amostra menor, mas com episódios e falas identificáveis.'
  },
  'Dossiê — Gustavinho': {
    pattern:'Participação ligada a eventos e rankings, com presença em momentos coletivos e integração rápida ao folclore do grupo.',
    incidents:['Participação em listas de contribuição e organização da Festa Junina 2026.','Quarto lugar no ranking do Festival de Inverno 2025, com comentário sobre a atuação de sábado.','Terceiro lugar em ranking da Expo Rio Negrinho 2026.','Mensagens de aniversário e comentários sobre encontros e situações do grupo.'],
    contradiction:'Recebe avaliações positivas e chega perto do pódio, mas as próprias classificações sempre encontram um “porém” para explicar por que não ficou acima.',
    reading:'O competidor em desenvolvimento: já entrou no sistema de avaliação e agora precisa sobreviver ao regulamento variável dos Bão.',
    confidence:'Média · histórico suficiente para padrões de eventos, ainda menor que o dos membros mais antigos.'
  },
  'Dossiê — Gabriel Muziol': {
    pattern:'Presença documental mais concentrada em participações pontuais, mensagens de convivência e acontecimentos de eventos.',
    incidents:['Título de “Zeus” registrado no Ranking Oficial dos Bão 2025, edição Muzi Fest.','Comentário sobre a noite e a casa após o evento de março de 2026.','Participação em felicitações e brincadeiras recorrentes do grupo.'],
    contradiction:'O título mitológico é grandioso, mas a autoridade depende de um ranking informal escrito pelos próprios amigos.',
    reading:'Figura de destaque em um episódio específico do folclore do grupo. O apelido Zeus está documentado; extrapolações além disso seriam especulação.',
    confidence:'Limitada a média · volume baixo; perfil concentrado em poucos episódios.'
  },
  'Dossiê — Schoffel': {
    pattern:'Presença menos frequente no chat, mas com menções recorrentes à expectativa de comparecimento e atualizações pessoais importantes.',
    incidents:['Referências repetidas a “procura-se” e à capa de invisibilidade nos rankings.','Registro de que teria confirmado presença e não comparecido em edição de 2025.','Atualização em agosto de 2026 sobre casamento, paternidade e viagem.','Participação em felicitações e mensagens pontuais.'],
    contradiction:'A vida pessoal avança e traz notícias importantes, mas o grupo continua medindo sua participação pela presença nos encontros.',
    reading:'Participante de aparições especiais: a ausência virou piada recorrente, sem apagar o vínculo com os demais.',
    confidence:'Média · padrão de ausência é recorrente, embora o volume total seja reduzido.'
  },
  'Dossiê — Luca Raphael': {
    pattern:'Atuação concentrada em organização de eventos, comunicação logística e resolução de pendências práticas.',
    incidents:['Comunicado de mudança de local do evento por questão de alvará (março de 2026).','Organização do Luca & Zigue Fest e do rateio do espaço.','Cobrança de R$ 100 para reparo de portão após dano (março de 2026).','Divulgação de crediário da loja da família (julho de 2026).'],
    contradiction:'O anfitrião que garante a experiência também aparece no pós-evento cobrando reparos e resolvendo a conta que ficou.',
    reading:'Produtor e anfitrião: sua marca no acervo é fazer o evento acontecer — e cuidar das consequências depois.',
    confidence:'Média · mensagens longas e fatos logísticos bem documentados.'
  },
  'Dossiê — Carlos Eduardo': {
    pattern:'Participação mais pontual, com mensagens de convivência, felicitações e aparições em eventos que ganham destaque nos rankings.',
    incidents:['Terceiro lugar no Festival de Inverno 2025, com menção a três dias de participação.','Retorno destacado no ranking Luca & Zigue Fest 2026.','Mensagens de aniversário com provocações pessoais, como a referência à “décima” namorada do Edu.'],
    contradiction:'O grupo descreve períodos de ausência, mas quando aparece consegue voltar diretamente para o centro de uma história ou ranking.',
    reading:'O participante de temporadas: menos volume de conversa, mas aparições que ficam registradas no folclore coletivo.',
    confidence:'Limitada a média · volume baixo; conclusões restritas aos episódios registrados.'
  },
  'Dossiê — Monteiro': {
    pattern:'Baixo volume de mensagens, com aparições ligadas a eventos, felicitações, avisos de ausência e ofertas comerciais inusitadas.',
    incidents:['Comunicado de saída do grupo em julho de 2024 associado à mudança de cidade.','Anúncio de galo sedoso para venda por R$ 100 (dezembro de 2025).','Participação em rankings e avisos de que não poderia comparecer a eventos.'],
    contradiction:'A participação é discreta, mas as aparições têm alto potencial de virar história — especialmente quando envolvem comércio fora do comum.',
    reading:'O comerciante de oportunidades improváveis. O material sustenta o humor sobre anúncios e presença irregular, não uma biografia extensa.',
    confidence:'Limitada · baixo volume total; leitura deliberadamente conservadora.'
  },
  'Dossiê — Ziguinho': {
    pattern:'Participação pontual em eventos, mensagens de convivência e organização de programações próprias.',
    incidents:['Programação de evento de julho de 2026 com jogos, transmissão de futebol, costela e sequência de atividades.','Participação em rankings e felicitações.','Identificação mantida separada de Eric Gabriel Nalevaia, apesar da semelhança dos apelidos.'],
    contradiction:'O cronograma de evento é bastante detalhado, mas o próprio apelido exige cuidado extra no cadastro para não ser confundido com outro integrante.',
    reading:'Um integrante com registro próprio e amostra menor. A principal cautela editorial é preservar sua identidade distinta da de Zigue.',
    confidence:'Limitada a média · poucos registros longos; identidade separada preservada.'
  },
  'Dossiê — Iltinho': {
    pattern:'Amostra recente e pequena, composta principalmente por interações sociais, felicitações e participação nas piadas coletivas.',
    incidents:['Mensagem sobre pessoas que enviaram comunicação formal ao seu pai (maio de 2026).','Participação em felicitações e provocações de aniversário.','Comentário sobre o grupo e suas discussões em novembro de 2026.'],
    contradiction:'Já entrou no vocabulário e nas brincadeiras do grupo, mas ainda não existe histórico suficiente para sustentar uma personalidade documental mais abrangente.',
    reading:'Estagiário do caos: já foi integrado à resenha, mas seu prontuário permanece em construção.',
    confidence:'Baixa · 177 mensagens; evitar conclusões amplas até haver mais material.'
  },

  depth:{
    'Dossiê — Vinicius Martinez':{behavior:'A amostra mostra um participante com função de articulador: além de conversar, ele produz mensagens que coordenam ações dos demais. Há registros de listas e comunicados desde 2024 e continuidade em 2026. O padrão não é apenas falar muito; é transformar conversa em tarefa, prazo, confirmação e prestação de contas.',social:'A relação com o grupo aparece em dois papéis simultâneos: anfitrião/organizador e alvo de ranking, cobrança e brincadeira. Isso cria uma espécie de personagem institucional que também está sujeito às regras que ajuda a escrever.',roast:'Se o grupo fosse uma prefeitura, Vinee seria prefeito, secretário de eventos, setor de protocolo e servidor que manda o lembrete de pagamento. O problema é que ele também é o cidadão que recebe multa por atraso. A diretoria tem mais documentos que uma repartição e, ainda assim, a previsão de chegada continua sendo uma obra de ficção.',limits:'As métricas somam dois grupos e não distinguem, sozinhas, mensagens originais de textos encaminhados ou listas copiadas. Volume alto sustenta confiança sobre recorrência, não sobre intenção ou personalidade.'},
    'Dossiê — Zigue':{behavior:'O material revela uma atuação muito orientada à execução: horários, local, estrutura, orçamento, colaboração e instruções. Em setembro de 2025 há comunicado operacional de evento; em 2026 aparecem pedido de contribuição para atração musical e convocação para mudança residencial com café e cuque.',social:'O grupo utiliza episódios de humor e a própria explicação “Tentei fazer graça” como parte do folclore. Ao mesmo tempo, os registros mostram uma pessoa que assume tarefas concretas para fazer encontros acontecerem.',roast:'Zigue consegue transformar até uma mudança de casa em evento com coffee break. Se pedir ajuda para carregar um sofá, provavelmente manda briefing, cronograma, orçamento e pesquisa de satisfação. O único projeto que não fecha no prazo é a piada que precisa de nota explicativa.',limits:'O volume inclui dois grupos e bastante conteúdo não textual. O perfil está bem sustentado em organização e comunicação, mas não autoriza conclusões sobre a vida fora do acervo.'},
    'Dossiê — Muziol':{behavior:'Os registros apontam forte associação com sistemas de classificação. Rankings oficiais aparecem em diferentes anos e eventos, com posições, critérios e comentários individualizados. O participante não apenas reage aos acontecimentos: ele os transforma em placar e memória comparativa.',social:'O papel de avaliador é também uma posição de exposição. Como aparece no mesmo universo que classifica, vira alvo natural de questionamentos sobre imparcialidade e conflito de interesses.',roast:'Muziol não vai a uma festa: ele abre uma comissão parlamentar de desempenho. Até para comer uma costela deve existir critério de pontuação, prazo para recurso e uma planilha com desempenho por período. O único ranking que ele nunca publica é o de quantas vezes mudou o regulamento.',limits:'A análise é especialmente forte para o papel de cronista competitivo. Não se deve confundir protagonismo em rankings com autoridade real ou com comportamento fora das brincadeiras do grupo.'},
    'Dossiê — Edu Muehlbauer':{behavior:'A participação combina divulgação comercial, mensagens práticas e histórias que viraram referências internas. Há ofertas de serviços e produtos em 2026, organização de contribuição para evento e episódios antigos ligados ao Kwid e à recuperação de cobertor e travesseiros.',social:'O participante aparece tanto como alguém que oferece soluções e oportunidades quanto como protagonista de histórias que os demais reaproveitam para provocar. O grupo mistura apoio logístico, divulgação e brincadeira pessoal.',roast:'Edu olha para qualquer objeto e enxerga três coisas: uma oportunidade de venda, um post de divulgação e uma chance de criar uma saga. O Kwid não é um carro; é uma franquia. O cobertor não era roupa de cama; era uma operação de resgate. Se encontrar uma pedra na rua, amanhã tem link, cupom e plano mensal.',limits:'Os registros incluem mensagens de divulgação e conteúdo encaminhado, o que pode inflar a contagem. O roast usa episódios públicos no grupo, não presume que ofertas ou histórias definam toda a pessoa.'},
    'Dossiê — Allan Giordani':{behavior:'As mensagens selecionadas mostram atenção a consequências sociais dos eventos: preocupação com repercussão de stories, orientação para ouvir quem sinalizar que está passando do ponto e comunicação de vaga em excursão. Também aparecem convocações para conversa presencial.',social:'A postura é de comentarista e fiscal informal de danos: tenta orientar os demais e proteger a reputação coletiva, mas participa do mesmo ambiente que produz as situações analisadas.',roast:'Allan é o departamento de compliance de uma empresa cujo código de conduta foi escrito às três da manhã. Faz comunicado preventivo, alerta sobre riscos e tenta proteger a imagem institucional. Só que trabalha no mesmo prédio onde acontecem as ocorrências e, vez ou outra, aparece no relatório como parte interessada.',limits:'Apesar do total expressivo, a atividade nos últimos 12 meses caiu bastante em comparação com os demais do primeiro grupo. A leitura deve considerar que a amostra é concentrada em períodos anteriores.'},
    'Dossiê — Amaro':{behavior:'O material destaca influência por meio de espaço físico, regras coletivas e comunicação de eventos. O comunicado de maio de 2024 propõe critérios rígidos para permanência no grupo; referências posteriores consolidam a Amaros House como ponto de encontro.',social:'A sede dá influência prática: quem controla o local ajuda a definir onde a turma se reúne. O próprio participante também é personagem dos rankings e das piadas que circulam na comunidade.',roast:'Amaro não tem uma casa; tem uma embaixada com política externa, regras de imigração e taxa de permanência. O grupo pode até votar, mas se a reunião for na Amaros House o decreto já vem com endereço. E quando publica ranking, todo mundo ganha primeiro lugar — desde que aceite a observação constrangedora que vem entre parênteses.',limits:'A leitura tem boa sustentação em episódios marcantes, mas há menos variedade de mensagens longas do que nos três maiores perfis. O papel de anfitrião não deve ser extrapolado para traços pessoais fora do grupo.'}
  }
};
function Dashboard({ onSignOut, email, isAdmin }) {
  const [activeArea, setActiveArea] = React.useState('inicio');
  const [data, setData] = React.useState({
    groups: [],
    members: [],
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
  const [timelineFilters, setTimelineFilters] = React.useState({ group: 'all', type: 'all', from: '', to: '' });
  const [globalSearch, setGlobalSearch] = React.useState('');
  const [globalResults, setGlobalResults] = React.useState([]);
  const [globalSearchLoading, setGlobalSearchLoading] = React.useState(false);
  const [globalSearchError, setGlobalSearchError] = React.useState('');
  const [globalSearchDone, setGlobalSearchDone] = React.useState(false);
  const [globalFilters, setGlobalFilters] = React.useState({ group: 'all', member: 'all', type: 'all', from: '', to: '' });
  const [occurrences, setOccurrences] = React.useState([]);
  const [occurrencesLoading, setOccurrencesLoading] = React.useState(false);
  const [occurrenceError, setOccurrenceError] = React.useState('');
  const [occurrenceTitle, setOccurrenceTitle] = React.useState('');
  const [occurrenceSummary, setOccurrenceSummary] = React.useState('');
  const [occurrenceDate, setOccurrenceDate] = React.useState('');
  const [selectedOccurrenceId, setSelectedOccurrenceId] = React.useState('');
  const [occurrenceSaving, setOccurrenceSaving] = React.useState(false);


  async function loadOccurrences() {
    setOccurrencesLoading(true); setOccurrenceError('');
    try {
      const { data: rows, error } = await supabase.from('occurrences')
        .select('id,title,summary,occurred_at,status,created_at,occurrence_messages(id,message_id,display_order,messages(id,body,sender_name_original,sent_at,message_type,chat_groups(name),members(display_name)))')
        .order('occurred_at', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false });
      if (error) throw error;
      setOccurrences(rows || []);
    } catch (error) { setOccurrenceError(error?.message || 'Não foi possível carregar as ocorrências.'); }
    finally { setOccurrencesLoading(false); }
  }

  async function createOccurrence(event) {
    event.preventDefault();
    if (!isAdmin || !occurrenceTitle.trim()) return;
    setOccurrenceSaving(true); setOccurrenceError('');
    try {
      const { data: created, error } = await supabase.from('occurrences').insert({
        title: occurrenceTitle.trim(),
        summary: occurrenceSummary.trim() || null,
        occurred_at: occurrenceDate ? new Date(`${occurrenceDate}T12:00:00`).toISOString() : null,
        created_by: (await supabase.auth.getUser()).data.user?.id || null,
      }).select('id').single();
      if (error) throw error;
      setOccurrenceTitle(''); setOccurrenceSummary(''); setOccurrenceDate('');
      await loadOccurrences();
      setSelectedOccurrenceId(created.id);
    } catch (error) { setOccurrenceError(error?.message || 'Não foi possível criar a ocorrência.'); }
    finally { setOccurrenceSaving(false); }
  }

  async function attachMessageToOccurrence(message) {
    if (!isAdmin || !selectedOccurrenceId) return;
    setOccurrenceError('');
    try {
      const { error } = await supabase.from('occurrence_messages').insert({ occurrence_id: selectedOccurrenceId, message_id: message.id, display_order: Date.parse(message.sent_at) || 0 });
      if (error && error.code !== '23505') throw error;
      await loadOccurrences();
    } catch (error) { setOccurrenceError(error?.message || 'Não foi possível vincular a mensagem.'); }
  }

  async function runGlobalSearch(event) {
    event?.preventDefault();
    const term = globalSearch.trim();
    if (term.length < 2) { setGlobalSearchError('Digite pelo menos 2 caracteres para pesquisar.'); setGlobalResults([]); setGlobalSearchDone(false); return; }
    setGlobalSearchLoading(true); setGlobalSearchError(''); setGlobalSearchDone(false);
    try {
      let query = supabase.from('messages')
        .select('id,body,sender_name_original,sent_at,message_type,member_id,group_id,chat_groups(name),members(display_name)')
        .textSearch('body', term, { config: 'portuguese', type: 'websearch' })
        .order('sent_at', { ascending: false })
        .limit(100);
      if (globalFilters.group !== 'all') query = query.eq('group_id', globalFilters.group);
      if (globalFilters.member !== 'all') query = query.eq('member_id', globalFilters.member);
      if (globalFilters.type !== 'all') query = query.eq('message_type', globalFilters.type);
      if (globalFilters.from) query = query.gte('sent_at', new Date(`${globalFilters.from}T00:00:00`).toISOString());
      if (globalFilters.to) {
        const dayAfter = new Date(`${globalFilters.to}T00:00:00`);
        dayAfter.setDate(dayAfter.getDate() + 1);
        query = query.lt('sent_at', dayAfter.toISOString());
      }
      const { data: results, error } = await query;
      if (error) throw error;
      setGlobalResults(results || []);
      setGlobalSearchDone(true);
    } catch (error) { setGlobalSearchError(error?.message || 'Não foi possível pesquisar o acervo.'); setGlobalResults([]); }
    finally { setGlobalSearchLoading(false); }
  }

  const timelineGroups = [...new Set(profileData.evidence.map((item) => item.messages?.chat_groups?.name).filter(Boolean))].sort((a,b) => a.localeCompare(b, 'pt-BR'));
  const filteredTimeline = profileData.evidence.filter((item) => {
    const message = item.messages || {};
    const date = message.sent_at ? new Date(message.sent_at) : null;
    const day = date && !Number.isNaN(date.getTime()) ? `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}` : '';
    return (timelineFilters.group === 'all' || message.chat_groups?.name === timelineFilters.group)
      && (timelineFilters.type === 'all' || message.message_type === timelineFilters.type)
      && (!timelineFilters.from || (day && day >= timelineFilters.from))
      && (!timelineFilters.to || (day && day <= timelineFilters.to));
  }).sort((a,b) => new Date(a.messages?.sent_at || a.created_at) - new Date(b.messages?.sent_at || b.created_at));

  async function loadDashboard({ silent = false } = {}) {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setDataError('');

    try {
      const [groupsResult, messagesResult, membersResult, membersListResult, dossiersCountResult, dossiersListResult, galleryPeopleResult, rankingsResult] = await Promise.all([
        supabase.from('chat_groups')
          .select('id,name,description,source_file_name,imported_at')
          .order('name'),
        supabase.from('messages').select('id', { count: 'exact', head: true }),
        supabase.from('members').select('id', { count: 'exact', head: true }),
        supabase.from('members').select('id,display_name').order('display_name'),
        supabase.from('dossiers').select('id', { count: 'exact', head: true }),
        supabase.from('dossiers').select('id,member_id,title,summary,verdict,score,is_published,members(display_name,bio,avatar_url)').order('title'),
        supabase.from('gallery_asset_people').select('member_id,asset_id').eq('status','approved'),
        supabase.from('ranking_categories').select('id,name,slug,description,scoring_label,ranking_entries(position,score,note,members(display_name))').order('name'),
      ]);

      const failed = [groupsResult, messagesResult, membersResult, membersListResult, dossiersCountResult, dossiersListResult, rankingsResult, galleryPeopleResult]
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
        members: membersListResult.data ?? [],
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
        supabase.from('dossier_evidence').select('id,quote,commentary,display_order,created_at,messages(id,member_id,body,sender_name_original,sent_at,message_type,chat_groups(name))').eq('dossier_id', dossier.id).order('display_order', { ascending: true }),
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
          <button className={activeArea === 'busca' ? 'active' : ''} onClick={() => setActiveArea('busca')}><Search size={17}/><span>Busca no acervo</span><small>100</small></button>
          <button className={activeArea === 'ocorrencias' ? 'active' : ''} onClick={() => { setActiveArea('ocorrencias'); loadOccurrences(); }}><ClipboardList size={17}/><span>Ocorrências</span><small>{number(occurrences.length)}</small></button>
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
          <div className="topbar-context"><span className="topbar-overline">SEDE · ARQUIVO CENTRAL</span><div className="breadcrumb"><span>TRIBUNAL</span><i>/</i>{({inicio:'SALA DE OPERAÇÕES',plantao:'PLANTÃO DOS BÃO',grupos:'ARQUIVOS DE GRUPO',dossies:'DOSSIÊS PESSOAIS',galeria:'SALA DE EVIDÊNCIAS',ranking:'PROCURADOS DO MÊS',importacao:'ENTRADA DE PROVAS',regras:'PROTOCOLO INTERNO',busca:'BUSCA NO ACERVO',ocorrencias:'LIVRO DE OCORRÊNCIAS'})[activeArea]}</div></div>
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
        {activeArea === 'ocorrencias' && <section className="area-page page-enter occurrence-page">
          <div className="area-masthead dossier-masthead"><div className="masthead-sticker"><ClipboardList size={21}/><span>FATOS<br/>RELACIONADOS</span></div><div className="eyebrow">SETOR 09 · CRONOLOGIA DE EVENTOS</div><h1>Livro de <em>ocorrências.</em></h1><p>Reúna mensagens de diferentes participantes e grupos em um mesmo acontecimento. Cada item continua ligado à mensagem original.</p><div className="masthead-meta"><span>{number(occurrences.length)} OCORRÊNCIAS</span><span>VÍNCULOS COM FONTES ORIGINAIS</span></div></div>
          {isAdmin && <form className="occurrence-create-form" onSubmit={createOccurrence}><div className="eyebrow">ABRIR NOVA OCORRÊNCIA</div><label>TÍTULO DO ACONTECIMENTO<input value={occurrenceTitle} onChange={(event) => setOccurrenceTitle(event.target.value)} placeholder="Ex.: Churrasco no Rancho" required maxLength={140}/></label><label>RESUMO / CONTEXTO<textarea value={occurrenceSummary} onChange={(event) => setOccurrenceSummary(event.target.value)} placeholder="O que aconteceu? Contexto inicial, sem inventar detalhes..." rows={3}/></label><label>DATA DO ACONTECIMENTO<input type="date" value={occurrenceDate} onChange={(event) => setOccurrenceDate(event.target.value)}/></label><button type="submit" disabled={occurrenceSaving || !occurrenceTitle.trim()}>{occurrenceSaving ? <LoaderCircle className="spin" size={15}/> : <ClipboardList size={15}/>} CRIAR OCORRÊNCIA</button><small>Depois de criar, vá à Busca no acervo, selecione esta ocorrência e vincule as mensagens que documentam o evento.</small></form>}
          {occurrenceError && <div className="data-alert" role="alert"><strong>Operação não concluída.</strong><span>{occurrenceError}</span></div>}
          <div className="section-heading"><div><div className="eyebrow">REGISTROS AGRUPADOS</div><h2>Casos documentados</h2></div><button className="search-button" type="button" onClick={loadOccurrences} disabled={occurrencesLoading}>{occurrencesLoading ? <LoaderCircle className="spin" size={15}/> : <RefreshCw size={15}/>} ATUALIZAR</button></div>
          {occurrencesLoading ? <div className="empty-state"><LoaderCircle className="spin" size={20}/> CONSULTANDO OCORRÊNCIAS...</div> : occurrences.length ? <div className="occurrence-list">{occurrences.map((item,index) => <article className="occurrence-card" key={item.id}><div className="occurrence-card-top"><span>OCORRÊNCIA {String(index+1).padStart(3,'0')}</span><time>{item.occurred_at ? new Date(item.occurred_at).toLocaleDateString('pt-BR') : 'DATA NÃO DEFINIDA'}</time></div><h3>{item.title}</h3>{item.summary && <p>{item.summary}</p>}<div className="occurrence-card-meta"><span>{number(item.occurrence_messages?.length || 0)} FONTES VINCULADAS</span><span>{new Set((item.occurrence_messages || []).map((link) => link.messages?.member_id).filter(Boolean)).size || new Set((item.occurrence_messages || []).map((link) => link.messages?.sender_name_original).filter(Boolean)).size} PARTICIPANTES</span></div>{item.occurrence_messages?.length ? <div className="occurrence-evidence-list">{[...item.occurrence_messages].sort((a,b) => new Date(a.messages?.sent_at) - new Date(b.messages?.sent_at)).map((link) => <div className="occurrence-evidence" key={link.id}><time>{link.messages?.sent_at ? new Date(link.messages.sent_at).toLocaleString('pt-BR') : 'Data indisponível'}</time><strong>{link.messages?.members?.display_name || link.messages?.sender_name_original || 'Autor não identificado'}</strong><p>{link.messages?.body || '[Mensagem sem texto]'}</p><small>{link.messages?.chat_groups?.name || 'Grupo não identificado'}</small></div>)}</div> : <div className="occurrence-empty">Nenhuma mensagem vinculada ainda. Use a Busca no acervo para reunir as fontes deste acontecimento.</div>}</article>)}</div> : <div className="global-search-empty"><ClipboardList size={26}/><strong>Nenhuma ocorrência cadastrada.</strong><span>Crie a primeira ficha e comece a reunir as mensagens que contam a história do acontecimento.</span></div>}
        </section>}

        {activeArea === 'busca' && <section className="area-page page-enter global-search-page">
          <div className="area-masthead dossier-masthead"><div className="masthead-sticker"><Search size={21}/><span>ÍNDICE<br/>GERAL</span></div><div className="eyebrow">SETOR 08 · PESQUISA DOCUMENTAL</div><h1>Procure nos <em>registros.</em></h1><p>Pesquise e cruze palavras, participantes, grupos, tipos de mensagem e períodos nas conversas originais.</p><div className="masthead-meta"><span>{number(data.stats.messages)} MENSAGENS INDEXADAS</span><span>ATÉ 100 RESULTADOS POR BUSCA</span></div></div>
          <form className="global-search-form" onSubmit={runGlobalSearch}>
            <label htmlFor="global-archive-search">TERMO OU TRECHO DA CONVERSA</label>
            <div className="global-search-control"><Search size={19}/><input id="global-archive-search" value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} placeholder="Ex.: churrasco, Kwid, ranking, tô chegando..." autoComplete="off"/><button type="submit" disabled={globalSearchLoading}>{globalSearchLoading ? <LoaderCircle className="spin" size={17}/> : <Search size={17}/>} PESQUISAR</button></div>
            <div className="global-search-filters">
              <label>GRUPO<select value={globalFilters.group} onChange={(event) => setGlobalFilters((current) => ({...current,group:event.target.value}))}><option value="all">Todos os grupos</option>{data.groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}</select></label>
              <label>PARTICIPANTE<select value={globalFilters.member} onChange={(event) => setGlobalFilters((current) => ({...current,member:event.target.value}))}><option value="all">Todos os participantes</option>{data.members.map((member) => <option key={member.id} value={member.id}>{member.display_name || 'Participante sem nome'}</option>)}</select></label>
              <label>TIPO<select value={globalFilters.type} onChange={(event) => setGlobalFilters((current) => ({...current,type:event.target.value}))}><option value="all">Todos os tipos</option><option value="text">Texto</option><option value="image">Imagem</option><option value="video">Vídeo</option><option value="audio">Áudio</option><option value="document">Documento</option><option value="sticker">Figurinha</option><option value="other">Outros</option><option value="system">Sistema</option></select></label>
              <label>DE<input type="date" value={globalFilters.from} max={globalFilters.to || undefined} onChange={(event) => setGlobalFilters((current) => ({...current,from:event.target.value}))}/></label>
              <label>ATÉ<input type="date" value={globalFilters.to} min={globalFilters.from || undefined} onChange={(event) => setGlobalFilters((current) => ({...current,to:event.target.value}))}/></label>
              <button type="button" className="global-filter-reset" onClick={() => setGlobalFilters({group:'all',member:'all',type:'all',from:'',to:''})}>LIMPAR FILTROS</button>
            </div>
            <small>Busca textual indexada em português. Filtros combináveis por grupo, participante, tipo e período. Até 100 resultados.</small>
            {isAdmin && <label className="occurrence-link-picker">VINCULAR RESULTADOS À OCORRÊNCIA<select value={selectedOccurrenceId} onChange={(event) => setSelectedOccurrenceId(event.target.value)}><option value="">Selecione uma ocorrência (opcional)</option>{occurrences.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>}
          </form>
          {globalSearchError && <div className="data-alert" role="alert"><strong>Pesquisa não concluída.</strong><span>{globalSearchError}</span></div>}
          {globalSearchLoading ? <div className="empty-state"><LoaderCircle className="spin" size={20}/> VARRINDO OS REGISTROS...</div> : globalSearchDone ? <><div className="section-heading"><div><div className="eyebrow">RESULTADO DA CONSULTA</div><h2>{number(globalResults.length)} ocorrências encontradas</h2></div><span className="coming">LIMITE · 100</span></div>{globalResults.length ? <div className="global-search-results">{globalResults.map((message,index) => {
            const matchingDossier = data.dossiers.find((dossier) => dossier.member_id === message.member_id);
            return <article className="global-search-result" key={message.id}><div className="global-result-index">{String(index+1).padStart(3,'0')}</div><div className="global-result-body"><div className="global-result-meta"><strong>{message.members?.display_name || message.sender_name_original || 'Autor não identificado'}</strong><time>{message.sent_at ? new Date(message.sent_at).toLocaleString('pt-BR') : 'Data não informada'}</time></div><p>{message.body || '[Mensagem sem texto]'}</p><div className="global-result-foot"><span>{message.chat_groups?.name || 'Grupo não identificado'}</span><span>{(message.message_type || 'outro').toUpperCase()}</span>{isAdmin && selectedOccurrenceId && <button type="button" onClick={() => attachMessageToOccurrence(message)}>VINCULAR À OCORRÊNCIA</button>}{matchingDossier && <button type="button" onClick={() => { setActiveArea('dossies'); openDossier(matchingDossier); }}>ABRIR DOSSIÊ <ChevronRight size={13}/></button>}</div></div></article>;
          })}</div> : <div className="empty-state">Nenhuma mensagem contém esse termo. Tente outra palavra ou trecho.</div>}</> : <div className="global-search-empty"><Search size={26}/><strong>O arquivo inteiro está à disposição.</strong><span>Digite um termo acima para localizar mensagens em todos os grupos.</span></div>}
        </section>}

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
            <div className="profile-tabs" role="tablist" aria-label="Seções do dossiê"><button className={profileTab==='evidencias'?'active':''} onClick={()=>setProfileTab('evidencias')} type="button"><FileWarning size={15}/> Evidências <span>{profileData.evidence.length}</span></button><button className={profileTab==='linha'?'active':''} onClick={()=>setProfileTab('linha')} type="button"><Clock3 size={15}/> Linha do tempo <span>{profileData.evidence.length}</span></button><button className={profileTab==='mensagens'?'active':''} onClick={()=>setProfileTab('mensagens')} type="button"><MessageSquare size={15}/> Histórico <span>{profileData.messages.length}</span></button><button className={profileTab==='ficha'?'active':''} onClick={()=>setProfileTab('ficha')} type="button"><ClipboardList size={15}/> Ficha editorial</button><button className={profileTab==='galeria'?'active':''} onClick={()=>setProfileTab('galeria')} type="button"><Camera size={15}/> Fotos <span>+</span></button></div>
            {profileError && <div className="data-alert" role="alert"><strong>Falha ao carregar o perfil.</strong><span>{profileError}</span></div>}
            {profileLoading ? <div className="empty-state"><LoaderCircle className="spin" size={20}/> CONSULTANDO O PRONTUÁRIO...</div> : <>
              <div className={`profile-section ${profileTab==='evidencias'?'tab-visible':'tab-hidden'}`}><div className="section-heading"><div><div className="eyebrow">PROVAS SELECIONADAS · REGISTRO 01</div><h2>Evidências do dossiê</h2></div><span className="coming">{profileData.evidence.length} REGISTROS</span></div>{profileData.evidence.length ? <div className="evidence-list">{profileData.evidence.map((item,index) => <article className="evidence-card" key={item.id}><div className="evidence-card-top"><span><FileWarning size={14}/> EVIDÊNCIA #{String(index+1).padStart(3,'0')}</span><span>TD / DOC</span></div><blockquote>“{item.quote || item.messages?.body || 'Registro sem transcrição textual.'}”</blockquote>{item.commentary && <p>{item.commentary}</p>}<small className="evidence-source"><BadgeCheck size={12}/>{item.messages?.member_id === selectedDossier.member_id ? 'FONTE DIRETA' : 'FONTE CONTEXTUAL'} · {item.messages?.sender_name_original || 'Autor não identificado'}<span><Clock3 size={12}/>{item.messages?.sent_at ? new Date(item.messages.sent_at).toLocaleString('pt-BR') : 'Data não informada'} · {item.messages?.chat_groups?.name || 'Grupo não identificado'}</span></small></article>)}</div> : <div className="empty-state">Nenhuma evidência selecionada para este dossiê ainda.</div>}</div>
              <div className={`profile-section dossier-timeline ${profileTab==='linha'?'tab-visible':'tab-hidden'}`}>
                <div className="section-heading"><div><div className="eyebrow">CRONOLOGIA DOCUMENTAL · PROVAS SELECIONADAS</div><h2>Linha do tempo</h2></div><span className="coming">{filteredTimeline.length} / {profileData.evidence.length} MARCOS</span></div>
                <p className="section-intro">Filtre os registros por grupo, tipo de mensagem ou período. Cada marco aponta para uma mensagem existente no acervo.</p>
                <div className="timeline-filters" aria-label="Filtros da linha do tempo">
                  <label>GRUPO<select value={timelineFilters.group} onChange={(event) => setTimelineFilters((current) => ({...current,group:event.target.value}))}><option value="all">Todos os grupos</option>{timelineGroups.map((group) => <option key={group} value={group}>{group}</option>)}</select></label>
                  <label>TIPO DE REGISTRO<select value={timelineFilters.type} onChange={(event) => setTimelineFilters((current) => ({...current,type:event.target.value}))}><option value="all">Todos os tipos</option><option value="text">Texto</option><option value="image">Imagem</option><option value="video">Vídeo</option><option value="audio">Áudio</option><option value="document">Documento</option><option value="sticker">Figurinha</option><option value="other">Outros</option><option value="system">Sistema</option></select></label>
                  <label>DE<input type="date" value={timelineFilters.from} onChange={(event) => setTimelineFilters((current) => ({...current,from:event.target.value}))}/></label>
                  <label>ATÉ<input type="date" value={timelineFilters.to} min={timelineFilters.from || undefined} onChange={(event) => setTimelineFilters((current) => ({...current,to:event.target.value}))}/></label>
                  <button type="button" className="timeline-reset" onClick={() => setTimelineFilters({group:'all',type:'all',from:'',to:''})}>LIMPAR FILTROS</button>
                </div>
                {filteredTimeline.length ? <div className="timeline-list">{filteredTimeline.map((item,index)=><article className="timeline-item" key={item.id}><div className="timeline-marker"><span>{String(index+1).padStart(2,'0')}</span></div><div className="timeline-content"><div className="timeline-meta"><time>{item.messages?.sent_at ? new Date(item.messages.sent_at).toLocaleString('pt-BR') : 'Data não informada'}</time><span className={item.messages?.member_id===selectedDossier.member_id?'direct':'contextual'}>{item.messages?.member_id===selectedDossier.member_id?'FONTE DIRETA':'FONTE CONTEXTUAL'}</span></div><blockquote>“{item.quote || item.messages?.body || 'Registro sem transcrição textual.'}”</blockquote>{item.commentary && <p>{item.commentary}</p>}<small>{item.messages?.sender_name_original || 'Autor não identificado'} · {item.messages?.chat_groups?.name || 'Grupo não identificado'} · {(item.messages?.message_type || 'outro').toUpperCase()}</small></div></article>)}</div> : <div className="empty-state">Nenhum marco corresponde aos filtros selecionados.</div>}
              </div>
              <div className={`profile-section ${profileTab==='mensagens'?'tab-visible':'tab-hidden'}`}><div className="section-heading"><div><div className="eyebrow">TRANSCRIÇÕES INDEXADAS · ATÉ 50</div><h2>Histórico de mensagens</h2></div><span className="coming">FONTE ORIGINAL</span></div>{profileData.messages.length ? <div className="message-history">{profileData.messages.map((message,index) => <article className="message-row" key={message.id}><span className="message-index">{String(index+1).padStart(2,'0')}</span><div className="message-row-content"><div className="message-meta"><strong>{message.sender_name_original}</strong><span>{new Date(message.sent_at).toLocaleString('pt-BR')} · {message.chat_groups?.name || 'Grupo'}</span></div><p>{message.body}</p>{message.message_type !== 'text' && <small className="message-type">{message.message_type.toUpperCase()}</small>}</div></article>)}</div> : <div className="empty-state">Nenhuma mensagem vinculada a este participante.</div>}</div>
              <div className={`profile-section ${profileTab==='galeria'?'tab-visible':'tab-hidden'}`}><Gallery isAdmin={isAdmin} memberId={selectedDossier.member_id}/></div>
              <div className={`profile-section editorial-sheet ${profileTab==='ficha'?'tab-visible':'tab-hidden'}`}>{(() => { const editorial = dossierEditorial[selectedDossier.title] || null; return <><div className="eyebrow">FICHA EDITORIAL · PERFIL DO CIDADÃO</div><div className="dossier-editorial-head"><div><span className="dossier-editorial-role">{editorial?.role || 'Participante do arquivo'}</span><h2>{editorial?.alias || selectedDossier.members?.display_name || selectedDossier.title}</h2></div><span className="dossier-editorial-seal">TD<br/>DOSSIÊ</span></div><p className="dossier-editorial-roast">{editorial?.roast || selectedDossier.summary || 'Registro individual em preparação editorial.'}</p>{editorial?.quote && <blockquote className="dossier-editorial-quote">“{editorial.quote}”<small>{editorial.date}</small></blockquote>}{editorial?.tags?.length > 0 && <div className="dossier-editorial-tags">{editorial.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}{(() => { const report = dossierReports[selectedDossier.title]; return report ? <section className="dossier-investigation" aria-label="Relatório de investigação humorístico"><div className="dossier-investigation-heading"><span>RELATÓRIO COMPLEMENTAR · PANORAMA DO ACERVO</span><h3>O que o histórico revela.</h3><p>Leitura editorial de padrões e episódios registrados. Interpretações humorísticas não são fatos criminais nem avaliações reais de caráter.</p></div><div className="dossier-report-grid"><article><span>01 · PADRÃO DE ATUAÇÃO</span><p>{report.pattern}</p></article><article><span>02 · OCORRÊNCIAS DOCUMENTADAS</span><ul>{report.incidents.map((item) => <li key={item}>{item}</li>)}</ul></article><article><span>03 · CONTRADIÇÃO DO PRONTUÁRIO</span><p>{report.contradiction}</p></article><article><span>04 · LEITURA DO INVESTIGADOR</span><p>{report.reading}</p></article></div>{report.metrics && <section className="dossier-deep-dive"><div className="deep-dive-heading"><span>CAMADA 02 · AUDITORIA QUANTITATIVA</span><h4>O tamanho do prontuário.</h4><p>Contagens do banco de mensagens; conteúdo textual e mídias são separados para evitar confundir volume com participação escrita.</p></div><div className="dossier-metric-grid"><div><b>{number(report.metrics.total)}</b><span>mensagens totais</span></div><div><b>{number(report.metrics.text)}</b><span>mensagens textuais</span></div><div><b>{number(report.metrics.other)}</b><span>mídias e outros</span></div><div><b>{number(report.metrics.recent)}</b><span>últimos 12 meses</span></div></div><div className="dossier-metric-foot"><span>PRIMEIRO REGISTRO <b>{report.metrics.first}</b></span><span>REGISTRO MAIS RECENTE <b>{report.metrics.last}</b></span><span>GRUPOS <b>{report.metrics.groups}</b></span></div><div className="deep-dive-heading"><span>CAMADA 03 · PADRÕES RECORRENTES</span><h4>Assuntos que aparecem no histórico.</h4></div><div className="dossier-theme-list">{report.themes.map((theme)=><span key={theme}>{theme}</span>)}</div>{report.depth && report.depth[selectedDossier.title] && <div className="dossier-depth-grid"><article><span>COMPORTAMENTO DOCUMENTAL</span><p>{report.depth[selectedDossier.title].behavior}</p></article><article><span>DINÂMICA COM O GRUPO</span><p>{report.depth[selectedDossier.title].social}</p></article><article><span>ROAST ESTENDIDO · BIROBIRO</span><p>{report.depth[selectedDossier.title].roast}</p></article><article><span>LIMITES DA ANÁLISE</span><p>{report.depth[selectedDossier.title].limits}</p></article></div>}</section>}<div className="dossier-confidence"><strong>GRAU DE CONFIANÇA EDITORIAL</strong><span>{report.confidence}</span></div></section> : null; })()}<div className="editorial-facts"><span><b>{number(profileData.stats.totalMessages)}</b> mensagens no acervo</span><span><b>{number(profileData.evidence.length)}</b> evidências selecionadas</span><span><b>{profileData.stats.firstMessageAt ? new Date(profileData.stats.firstMessageAt).toLocaleDateString('pt-BR') : '—'}</b> primeiro registro</span><span><b>{profileData.stats.lastMessageAt ? new Date(profileData.stats.lastMessageAt).toLocaleDateString('pt-BR') : '—'}</b> registro mais recente</span><span><b>{selectedDossier.is_published ? 'Sim' : 'Não'}</b> publicação pública</span></div><div className="editorial-note"><strong>Veredito do Birobiro</strong><p>{selectedDossier.verdict || 'Veredito em revisão.'} Índice de zoeira: {dossierIndex[selectedDossier.title] || 'Em análise'}. Classificação fictícia, criada para a brincadeira entre amigos.</p></div><div className="editorial-note"><strong>Critério editorial</strong><p>Perfil humorístico baseado no relatório editorial e em episódios registrados no histórico. As métricas são atualizadas a partir do banco; aliases e identificadores alternativos não são fundidos sem confirmação. As mensagens exibidas na aba Histórico são as 50 mais recentes. O conteúdo de mídias não transcritas não foi presumido.</p></div></>; })()}</div>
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

createRoot(document.getElementById('root')).render(<React.StrictMode><React.Suspense fallback={<main className="auth-shell"><div className="auth-loading"><LoaderCircle className="spin" size={24}/> CARREGANDO SETOR...</div></main>}><App /></React.Suspense></React.StrictMode>);
