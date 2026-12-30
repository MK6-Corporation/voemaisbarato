/* ==========================================================
   CONFIGURAÇÃO DO SITE — edite somente este arquivo
   ========================================================== */
window.VMB = {
  // ID do Meta Pixel (só números). Deixe '' para desativar.  [PENDENTE]
  PIXEL_ID: '',

  // WhatsApp que recebe os leads, formato 55 + DDD + número, só dígitos.  [PENDENTE]
  WHATSAPP: '556892607341', // 55 + 68 + 9260-7341

  INSTAGRAM: 'https://www.instagram.com/voemaisbaratoviagens/',

  // Seção "Quem já voou com a gente": cole os links dos posts/reels do Instagram,
  // um por linha, entre aspas. No Instagram: abra o post > ··· > Copiar link.  [PENDENTE]
  INSTAGRAM_POSTS: [
    // 'https://www.instagram.com/p/XXXXXXXXXXX/',
    // 'https://www.instagram.com/reel/XXXXXXXXXXX/',
  ],

  // Depoimentos com fotos dos clientes (aparecem primeiro no carrossel).
  DEPOIMENTOS: [
    {
      fotos: ['assets/img/feedbacks/paulo-rebecca-1.webp', 'assets/img/feedbacks/paulo-rebecca-2.webp'],
      texto: 'Foi incrível a nossa viagem ao Rio de Janeiro com a Voe Mais Barato. Eles cuidaram de tudo pra gente: escolheram um bom hotel, nos indicaram os passeios, fechamos tudo com eles e ainda cuidaram do nosso embarque. É a minha agência de confiança, que eu indico pra todos.',
      nomes: 'Paulo e Rebecca',
      rota: 'Rio Branco → Rio de Janeiro',
      codigo: 'RBR ✈ RIO'
    },
    {
      // Fotos: salve como nayara-moises-1.webp (balão) e nayara-moises-2.webp (Madri)
      fotos: ['assets/img/feedbacks/nayara-moises-1.webp', 'assets/img/feedbacks/nayara-moises-2.webp'],
      texto: 'Fizemos nossa primeira viagem internacional e foi incrível. Realizamos o sonho de fazer o passeio de balão e ficamos muito satisfeitos com a agência. Inclusive, no roteiro, eles fizeram uma parada pra gente em Madri, otimizando muito a nossa viagem, coisa que não teríamos pensado. Foi incrível, já estou ansiosa para a próxima.',
      nomes: 'Nayara e Moisés',
      rota: 'Rio Branco → Istambul e Capadócia, Turquia',
      codigo: 'RBR ✈ MAD ✈ IST'
    },
    {
      // Fotos: salve como sandra-jeremias-1.webp e sandra-jeremias-2.webp
      fotos: ['assets/img/feedbacks/sandra-jeremias-1.webp', 'assets/img/feedbacks/sandra-jeremias-2.webp'],
      texto: 'Fizemos uma viagem incrível pro Nordeste, onde pudemos apreciar a beleza das praias e curtir com tranquilidade em pousadas que foram bem escolhidas. Nos apaixonamos por Maceió. É uma viagem que, com certeza, contaremos com a Voe Mais Barato pra cuidar das próximas. Somos clientes fiéis.',
      nomes: 'Sandra e Jeremias',
      rota: 'Rio Branco → Maceió',
      codigo: 'RBR ✈ MCZ'
    },
    {
      // Fotos: salve como emmanuelle-1.webp e emmanuelle-2.webp
      fotos: ['assets/img/feedbacks/emmanuelle-1.webp', 'assets/img/feedbacks/emmanuelle-2.webp'],
      texto: 'Sou suspeita pra falar, mas decidi registrar no nosso mural de depoimentos uma das viagens mais incríveis da minha vida. Conheci a Tailândia e fui a um santuário de elefantes na cidade de Phuket. Foi incrível, uma experiência única. Essa é uma viagem que eu recomendo a todos os nossos clientes.',
      nomes: 'Emmanuelle',
      rota: 'CCO da Voe Mais Barato · Phuket, Tailândia',
      codigo: '✈ HKT · PHUKET',
      equipe: true   // mostra o selo "Da nossa equipe" em vez de "Viagem real"
    },
  ],

  // Prints de feedbacks (WhatsApp, Stories, avaliações). Salve as imagens em
  // assets/img/feedbacks/ e liste aqui. "texto" é opcional (legenda curta).  [PENDENTE]
  FEEDBACKS: [
    // { img: 'assets/img/feedbacks/cliente-1.webp', texto: 'Maria · Gramado' },
  ]
};
