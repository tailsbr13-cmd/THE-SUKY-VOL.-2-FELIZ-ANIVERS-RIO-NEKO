# The Suky (Vol. 2) — #Feliz Aniversário, Neko

## Baixar o jogo
A cada mudança na `main`, o GitHub gera o APK e coloca em **Releases**: baixe `TheSuky-Vol2.apk` na versão mais recente. Também dá para gerar na mão em Actions > Gerar APK > Run workflow.

## Colocar o conteúdo pessoal
> Atenção: com o repositório público, qualquer pessoa vê as fotos, o áudio e o texto do livro. Deixe o repositório privado antes de enviar isso.

Tudo fica em `conteudo/`. Não precisa mexer no código.

| O quê | Onde | Nome do arquivo |
|---|---|---|
| Fala do Jaden na revelação | `conteudo/audio/` | `jaden_revelacao.mp3` ou `.wav` |
| Fotos do dia dos irmãos (até 8) | `conteudo/fotos/dia/` | `1.jpg`, `2.jpg`, `3.jpg`... sem pular números |
| Fotos dos créditos (até 24) | `conteudo/fotos/creditos/` | `1.jpg`, `2.jpg`, `3.jpg`... sem pular números |
| Texto e ilustrações do livro | `conteudo/livro/livro.js` | ilustrações na mesma pasta |
| Músicas próprias (opcional) | `conteudo/musicas/` | `menu.mp3`, `calmo.mp3`, `tenso.mp3`, `corrida.mp3`, `chefe.mp3`, `emocao.mp3`, `festa.mp3`, `triste.mp3` |

Legendas, tempos da cena da máscara, créditos e mensagem final: `conteudo/config.js`.
A cena da revelação se ajusta sozinha à duração do áudio. Enquanto um arquivo não existe, o jogo usa legendas, cenas dele mesmo e música sintetizada.

## Gerar o APK
**Caminho rápido** (Linux, macOS ou WSL; Node 18+, Python 3, Java 17+): `./gerar_apk.sh`

**Android Studio:** rode `npm install` e `python3 build.py`, abra a pasta `android-studio` e use Build > Build APK.

Assinatura: sem `suky.jks`, o APK sai com uma chave de teste fixa. Para usar uma chave própria, coloque `suky.jks` na pasta e a senha na variável `SUKY_SENHA`. Nunca envie a chave para o GitHub.

## Testar no computador
Abra `web/index.html` no Chrome. Setas/WASD movem, Espaço pula, Shift liga a velocidade, E especial, C desliza/esquiva, F golpe.

## Onde está cada coisa (`src/`)
- `historia.js`: capítulos, diálogos, finais, montagem e créditos
- `livre.js`: corrida, pulo duplo, deslizar, correr na parede, minimapa
- `luta.js`: escalada, perseguições, duelo, choque em supervelocidade
- `city.js`: cidade, trânsito, pedestres, céu | `actor.js`: animações | `char.js`: modelos 3D
- `trajes.js`: trajes do Suky e visual do Jaden e do vilão (dá para adicionar trajes na lista)
- `audio.js`, `fx.js`, `ui.js`, `livro.js`, `g.js` (motor e salvamento), `main.js` (menus e Explorar)
