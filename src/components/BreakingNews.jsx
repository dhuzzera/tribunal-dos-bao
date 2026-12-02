import React from 'react';
import { Radio, Zap, Clock3, Quote, Gavel, Flame, ArrowUpRight, FileText } from 'lucide-react';

const stories = [
  {
    tag: 'PLANTÃO · DOS BÃO',
    time: 'EDIÇÃO ESPECIAL',
    headline: 'Grupo de amigos transforma o próprio histórico em patrimônio documental — e ninguém assume a autoria',
    lead: 'Fontes próximas ao arquivo confirmam: a conversa nunca termina. Apenas muda de plataforma, de horário e de nível de constrangimento.',
    body: [
      'O Tribunal dos Bão apresenta sua primeira edição extraordinária: um resumo jornalístico, absolutamente parcial e assumidamente debochado, dos acontecimentos que entraram para a memória coletiva do grupo.',
      'No centro da investigação está o famoso ranking dos Bão — uma classificação em que aparecer, participar e protagonizar uma história vale mais do que simplesmente acumular pontos. É o único placar em que a liderança pode ser uma péssima notícia.',
    ],
    quote: '“O ranking dos bão, conta principalmente pelo fechamento com os bão + locuragem com os bão.”',
    source: 'Tratado dos Bão · material editorial enviado ao Tribunal',
  },
  {
    tag: 'BASTIDORES',
    time: 'ARQUIVO DE PERSONAGENS',
    headline: 'Muziol segue no centro da comissão de caos; Zigue mantém recorde informal de mensagens apagadas',
    lead: 'A disputa pelo protagonismo segue aberta. Especialistas consultados — todos suspeitos — recomendam cautela antes de abrir o grupo numa segunda-feira.',
    body: [
      'De um lado, o fiscal do ranking, que trata o placar como assunto de Estado. Do outro, o homem que já resumiu uma tentativa de humor com a frase “Tentei fazer graça. Deu errado.”',
      'Enquanto isso, o restante do elenco alterna entre promessas de chegada, ausências estratégicas e participações especiais que merecem registro em ata.',
    ],
    quote: '“Almoço, horário de almoço: 09:00 às 15:00”',
    source: 'Tratado dos Bão · citações preservadas do texto enviado',
  },
  {
    tag: 'MEMÓRIA DO GRUPO',
    time: 'CASOS EMBLEMÁTICOS',
    headline: 'Rancho, Verve e histórias que continuam rendendo pauta muito depois do domingo',
    lead: 'Alguns episódios não precisam de investigação adicional: basta mencionar o nome e o grupo inteiro sabe que vem história.',
    body: [
      'Entre os capítulos mais lembrados estão a reunião no Rancho de Fragosos, a saga da Vodka Verve e os acontecimentos que transformaram um simples encontro entre amigos em material para uma edição especial.',
      'O arquivo trata esses relatos como memória e humor interno — não como boletim policial, prova de infração ou acusação contra qualquer participante.',
    ],
    quote: '“Dirigia 1 min, VOMITAVA 30 MIN.”',
    source: 'Tratado dos Bão · relato humorístico fornecido pelo administrador',
  },
];

const cast = [
  ['Vinicius Martinez', 'O rei do “já estou chegando”', 'Promete presença, negocia o horário e mantém o suspense até o último minuto.'],
  ['Lucas Muziol', 'O fiscal do ranking', 'Acompanha a classificação com a seriedade de quem administra uma comissão nacional.'],
  ['Eric Gabriel (Zigue)', 'O editor de mensagens', 'Quando a piada não encaixa, o histórico ganha uma sequência de atualizações.'],
  ['Allan Giordani', 'O sócio honorário', 'Defendeu a agenda dos solteiros e acabou descobrindo que a vida tem outros planos.'],
  ['Eduardo Muehlbauer', 'O sobrevivente do cotidiano', 'Entre projetos, histórias e imprevistos, sempre aparece um novo capítulo.'],
  ['Gabriel Amaro', 'O veterano da resenha', 'Mudou a rotina, mas segue com credencial vitalícia no departamento de convocação.'],
];

export default function BreakingNews() {
  const [activeStory, setActiveStory] = React.useState(0);
  const story = stories[activeStory];

  return (
    <section className="area-page page-enter breaking-page">
      <div className="breaking-alert"><span className="breaking-live"><i/> PLANTÃO DOS BÃO</span><span>EDIÇÃO EXTRAORDINÁRIA · ARQUIVO CENTRAL</span><span className="breaking-alert-right"><Zap size={13}/> NOTÍCIA DE ÚLTIMA HORA</span></div>
      <header className="breaking-masthead">
        <div className="breaking-brandline"><span>TD—001 <b>·</b> JORNAL DO TRIBUNAL</span><span>EDIÇÃO Nº 001 <b>·</b> SÃO BENTO DO SUL / SC</span></div>
        <div className="breaking-title-row"><div><div className="eyebrow">A VERDADE, COM UM POUCO DE DRAMATIZAÇÃO</div><h1>BREAKING <em> BÃO.</em></h1><p>O plantão que ninguém pediu. A cobertura que o grupo merece.</p></div><div className="breaking-seal"><Radio size={25}/><b>AO<br/>VIVO</b></div></div>
        <div className="breaking-ticker"><span>ÚLTIMA HORA</span><p>Ranking em observação · Nenhum integrante confirma os fatos · Todos têm uma versão diferente</p><span>● TRANSMITINDO</span></div>
      </header>

      <div className="breaking-layout">
        <main className="breaking-main">
          <div className="breaking-section-label"><span>01 / MANCHETE PRINCIPAL</span><span><Clock3 size={12}/> COBERTURA ESPECIAL</span></div>
          <article className="breaking-lead-story">
            <div className="breaking-image-placeholder breaking-group-photo"><img src="/images/os-bao-grupo.jpg" alt="Os Bão reunidos em uma noite de resenha" /><div className="breaking-image-stamp">DOCUMENTO<br/>RESERVADO</div><div className="breaking-image-caption">OS SUSPEITOS · TODOS REUNIDOS · TD—001</div></div>
            <div className="breaking-story-copy"><div className="breaking-story-meta"><span>REPORTAGEM ESPECIAL</span><span>LEITURA: 12 MIN</span></div><h2>O caso Os Bão: 15 cidadãos, 54 mil mensagens e nenhum sinal de supervisão adulta</h2><p className="breaking-deck">Um grupo, milhares de mensagens e um ranking cuja lógica desafia a matemática, a sobriedade e o bom senso.</p><p>O que começou como conversa entre amigos virou um ecossistema autossustentável de fofoca, logística duvidosa e decisões que, sob qualquer avaliação técnica, deveriam ter sido interrompidas por um adulto responsável. O problema é que os adultos são vocês.</p><p>O grupo tem mais departamentos que uma prefeitura: convocação, justificativa de ausência, auditoria do ranking, perícia de áudio, recuperação de mensagens apagadas, comissão de eventos e um setor jurídico especializado em prints sem contexto. A única área que não funciona é a de planejamento — justamente a que deveria coordenar todas as outras.</p><p>O ranking dos Bão é o maior experimento social da região. Um sistema em que ninguém sabe exatamente como pontua, mas todo mundo sabe quando foi injustiçado. A primeira posição não é necessariamente vitória; às vezes é só o reconhecimento público de que o cidadão passou do limite. É o único ranking em que o premiado recebe parabéns e uma recomendação para procurar ajuda.</p><p>Quando a turma tenta organizar um encontro, começa uma novela em capítulos: alguém pergunta quem vai, outro responde “vamos vendo”, um terceiro exige confirmação, aparece uma enquete, alguém muda o horário, dois somem e o último confirma quando o evento já está no segundo tempo. A logística é tão eficiente que, se dependesse de vocês, até uma ida à padaria precisaria de grupo de trabalho, ata e plano de contingência.</p><blockquote><Quote size={18}/><span>“Único ranking onde o 1º não é quem ganha.”</span></blockquote><p className="breaking-source">FONTE: Tratado dos Bão · análise humorística enviada ao Tribunal</p></div>
          </article>

          <div className="breaking-section-label"><span>02 / GIRO DE NOTÍCIAS</span><span>SELECIONE UMA PAUTA</span></div>
          <div className="breaking-story-tabs" role="tablist" aria-label="Notícias do plantão">
            {stories.map((item,index) => <button type="button" role="tab" aria-selected={activeStory===index} className={activeStory===index?'active':''} key={item.tag} onClick={()=>setActiveStory(index)}><small>0{index+1} · {item.tag}</small><strong>{item.headline}</strong><span>LER REPORTAGEM <ArrowUpRight size={12}/></span></button>)}
          </div>
          <article className="breaking-full-article">
            <div className="breaking-story-meta"><span>{story.tag}</span><span>{story.time}</span></div>
            <h2>{story.headline}</h2><p className="breaking-deck">{story.lead}</p>
            {story.body.map((paragraph,index)=><p key={index}>{paragraph}</p>)}
            <blockquote><Quote size={18}/><span>{story.quote}</span></blockquote>
            <p className="breaking-source">FONTE: {story.source}</p>
          </article>

          <div className="breaking-section-label"><span>03 / QUEM É QUEM</span><span>ELENCO SOB OBSERVAÇÃO</span></div>
          <div className="breaking-cast-grid">{cast.map(([name,title,desc],index)=><article className="breaking-cast-card" key={name}><div className="breaking-cast-number">FICHA Nº 0{index+1}</div><h3>{name}</h3><strong>{title}</strong><p>{desc}</p></article>)}</div>

          <section className="biro-verdict">
            <div className="biro-verdict-top"><span><Gavel size={15}/> EDITORIAL · ASSINADO</span><span>TD / VEREDITO 001</span></div>
            <div className="biro-verdict-heading"><div><div className="eyebrow">A PALAVRA FINAL DO NOSSO COMENTARISTA</div><h2>O veredito de <em>Biro Biro.</em></h2></div><div className="biro-stamp">SEM<br/>RECURSO</div></div>
            <p>Depois de analisar o material, ouvir as versões — que são aproximadamente 47 para cada acontecimento — e considerar a quantidade absurda de energia gasta para organizar a própria bagunça, Biro Biro apresenta o diagnóstico coletivo.</p>
            <p>Vocês são um bando de figuras que não conseguem simplesmente viver uma experiência. Precisam transformar tudo em conteúdo, competição ou motivo para encher o saco de alguém. Se um chega atrasado, vira pauta. Se outro não vai, vira votação. Se alguém vai bem, o ranking suspeita. Se vai mal, ganha destaque. Se ninguém fez nada, inventam uma categoria nova para não perder o costume.</p>
            <p>O grupo funciona como uma firma falida em que todos são sócios, ninguém sabe qual é o produto e a única meta trimestral é conseguir reunir a diretoria sem que alguém termine perdido, sem bateria ou devendo explicação. O setor de comunicação é comandado por quem manda 38 mensagens seguidas; o RH é o Muziol; a auditoria é feita por quem também deveria estar sendo investigado; e o departamento jurídico é um print fora de contexto.</p>
            <p>Vocês têm a organização de uma excursão escolar sem professor, a pontualidade de uma obra pública, a capacidade de planejamento de uma galinha atravessando a rodovia e a maturidade emocional de um grupo que ainda precisa votar se determinada atitude foi Cuiuda ou Macia. Se a vergonha pagasse imposto, São Bento do Sul já teria quitado a dívida pública.</p>
            <p>Mas tem um detalhe irritante: por trás dessa coleção de decisões questionáveis, existe uma amizade que continua funcionando. Vocês se zoam, se cobram, se cancelam por 15 minutos, fazem reunião extraordinária e depois aparecem de novo como se nada tivesse acontecido. O grupo é um desastre administrativo, mas é também o arquivo vivo de uma porção de histórias que só fazem sentido porque foram vividas juntos.</p>
            <div className="biro-verdict-ruling"><span>DECISÃO FINAL</span><strong>CULPADOS DE SEREM BÃO DEMAIS NA RESENHA.</strong><small>Pena: continuar se encontrando, preservar as histórias e parar de dar trabalho ao arquivo.</small></div>
            <div className="biro-signature"><span>BIROBiro</span><small>COMENTARISTA OFICIAL · TRIBUNAL DOS BÃO</small></div>
          </section>
        </main>

        <aside className="breaking-rail">
          <section className="breaking-rail-card breaking-rail-alert"><div className="breaking-rail-kicker"><Flame size={14}/> ALERTA DO ARQUIVO</div><h3>O grupo está em silêncio há mais de 12 minutos.</h3><p>As autoridades recomendam não comemorar. Pode ser apenas falta de bateria — ou alguém preparando uma nova pauta.</p><span>STATUS: MONITORAMENTO CONTÍNUO</span></section>
          <section className="breaking-rail-card"><div className="eyebrow">RESUMO DA REDAÇÃO</div><h3>O que já sabemos</h3><ul><li>O ranking continua sendo assunto sério demais para uma brincadeira.</li><li>Há pelo menos uma versão diferente para cada história.</li><li>O arquivo segue aberto para novos capítulos.</li></ul></section>
          <section className="breaking-rail-card breaking-quote-card"><Quote size={20}/><p>“Tentei fazer graça. Deu errado.”</p><small>— UMA FRASE QUE VIROU MANCHETE</small></section>
          <section className="breaking-rail-card breaking-disclaimer"><FileText size={16}/><strong>NOTA DA REDAÇÃO</strong><p>Conteúdo satírico e privado, feito como brincadeira entre amigos. Os apelidos e comentários são humorísticos; não representam acusações, notícias factuais ou conclusões sobre a vida real de qualquer pessoa. As citações são reproduzidas do material editorial fornecido.</p></section>
        </aside>
      </div>
      <footer className="breaking-footer"><span>TRIBUNAL DOS BÃO · PLANTÃO EXTRAORDINÁRIO</span><span>OPINIÃO DE BIRO BIRO · FICÇÃO NA ESTÉTICA, AMIZADE NA VIDA REAL</span></footer>
    </section>
  );
}
