// ============================================================
//  CONTEÚDO PESSOAL — edite aqui, sem mexer no código do jogo
//  (depois de trocar arquivos, gere o APK de novo: ver LEIA-ME)
// ============================================================
window.CONTEUDO = {
  // FALA DO JADEN: coloque a gravação em conteudo/audio/ com um destes nomes.
  // O jogo usa a duração do arquivo para sincronizar as legendas e a cena.
  falaJaden: {
    arquivos: ["jaden_revelacao.mp3", "jaden_revelacao.wav"],
    // "em": momento da legenda, de 0 (começo) a 1 (fim) do áudio
    legendas: [
      { em: 0.00, texto: "Essa eu quase fui de Vasco em KKKKKKKK!" },
      { em: 0.27, texto: "Feliz aniversário, meu amorzinho!" },
      { em: 0.45, texto: "Pode tirar a máscara, Neko. Eu conheço o meu irmão mais novo, independente do nome, velocidade..." },
      { em: 0.78, texto: "Eu te amo muito e sinto muito orgulho de você." }
    ],
    mascaraEm: 0.52,          // quando Suky começa a tirar a máscara
    duracaoSemAudio: 19       // segundos da cena enquanto não houver gravação
  },
  // FOTOS: coloque 1.jpg, 2.jpg, 3.jpg... nas pastas abaixo. Faltando, o jogo usa cenas dele mesmo.
  fotosDoDia:      { pasta: "conteudo/fotos/dia/",      quantas: 8,  legendas: [] },
  fotosDosCreditos:{ pasta: "conteudo/fotos/creditos/", quantas: 24, legendas: [] },
  creditos: [
    ["Uma história de", "Jaden"], ["Para", "Neko"], ["Estrelando", "Neko como Suky"], ["E também", "Jaden"], ["Vilão que falou demais", "Ruptura"]
  ],
  mensagemFinal: "Obrigado por todas as aventuras, risadas e momentos que compartilhamos."
};
