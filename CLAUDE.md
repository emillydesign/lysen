# Site LYSEN (Emilly Urbano, AI-Driven Designer Gráfico e Web)

## Regras obrigatórias
- Só mexer no repositório **emillydesign/lysen**. Nunca usar outras contas do GitHub, conectores ou extensões ligadas ao Claude.
- Nunca enviar notificações ou solicitações para dispositivos, navegadores ou contas conectadas.
- Processar mídia somente neste PC, sem serviços externos nem controle de outros dispositivos ou navegadores conectados.
- Não instalar nada (sem git). Usar o mínimo de tokens, mantendo o site bonito.
- Responder em português.

## Publicar (sem git, pela API do GitHub)
O token fica em `%USERPROFILE%\.lysen-token` (nunca mostrar o conteúdo). Antes de editar, baixar a versão atual do repositório, porque ele pode ter sido editado em outro PC.

```powershell
$t=(Get-Content "$env:USERPROFILE\.lysen-token" -Raw).Trim()
$h=@{Authorization="Bearer $t";"User-Agent"="lysen";Accept="application/vnd.github+json"}
$f="index.html"; $u="https://api.github.com/repos/emillydesign/lysen/contents/$f"
$sha=$null; try{$sha=(Invoke-RestMethod $u -Headers $h).sha}catch{}
$b=@{message="Atualização";content=[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\$f"))}
if($sha){$b.sha=$sha}
Invoke-RestMethod $u -Method Put -Headers $h -Body ($b|ConvertTo-Json) -ContentType "application/json"
```
Site no ar: https://emillydesign.github.io/lysen/

## Marca
- Nome: LYSEN = "Ly" (Emilly) + "sen" (泉, nascente em japonês). Slogan: "A Creative Sanctuary".
- Paleta: #0A3323 dark green · #839958 moss · #F7F4D5 beige · #D3968C rosy brown · #105666 midnight green.
- Fontes: Lysen Script Regular (títulos) + Lysen Text Regular (textos), hospedadas localmente em `LysenScript-Regular.woff` e `LysenText-Regular.woff`. Usar o mesmo desenho e espaçamento em todas as palavras, sem tratamento especial para “Lysen”. Logo: icon.png (símbolo bege transparente), favicon.png e favicon.ico (símbolo branco transparente, completo e proporcional).
- Banner: `banner2.webp` com animação WebGL aprovada e nítida, em tela cheia, com símbolo e nome Lysen luminosos ao centro, chamada de impacto e convite “Explorar” com seta para baixo, com uma camada suave de azul-petróleo, preservando a cor da água, e vagalumes suaves desenhados em canvas; o menu só aparece depois de rolar além do banner.

## Preços (definidos pela Emilly, não alterar sem pedido)
- Entrada (abatidos ao fechar um plano): conceito de página R$ 50 · conceito de logo + nome R$ 75
- Planos: Nascente (site simples, 3 modelos) R$ 350 · Essência (identidade para quem já tem nome/conceito, até 3 ajustes) R$ 350 · Santuário (identidade + site) R$ 600 · Santuário Completo (tudo do zero + site até 3 páginas + 3 posts) R$ 750

## Contato
lysen.estudio@gmail.com · linkedin.com/in/emillyurbano6257 (nunca exibir cidade/endereço, telefone/WhatsApp ou e-mail pessoal)

## Animação do banner
- O GIF por deformação local da foto foi rejeitado: distorcia pedras, folhas e água e criava movimento de vai-e-volta. Não repetir essa abordagem nem publicar uma animação sem avaliar visualmente a naturalidade.
- A prévia 2 foi aprovada: correnteza contínua desde o topo, acelerando na queda; lago, ninfeias e vegetação com movimento suave ampliado; pedras fixas. Publicada via `banner-motion.js` e três texturas locais (`banner-motion-mask.png`, `banner-motion-soft.webp`, `banner-motion-flow.png`), sem vídeo, GIF ou bibliotecas externas. Preservar este movimento e a camada azul suave. Não usar serviços externos sem autorização da usuária.

## Cabeçalho e atmosfera
- Barra fixa de 64 px: símbolo `icon.png` sem nome escrito, em destaque à esquerda; links de texto sem bordas ou fundos de botão. No celular, menu expansível sobreposto, sem alterar a altura da barra.
- Vagalumes no banner e atrás do menu, com abdômen luminoso alongado, asas discretas, brilho independente e voo em curvas suaves. Desenho local, sem bibliotecas externas; interrompido fora da tela, em aba oculta e com movimento reduzido. A arte do banner usa a animação aprovada em WebGL, independente dos vagalumes.

- O símbolo deve aparecer inteiro, com margem dentro da barra. Não usar imagem maior que a área disponível nem botões em cápsula ao redor dos links.

- `icon.png` foi recuperado da arte original completa, com as pontas das pétalas preservadas e margem transparente. O arquivo anterior já continha um corte no desenho; não reutilizar essa versão antiga.

- Composição atual do banner: logo original completa em `logo-lysen.png` (nome acima do símbolo), com fundo transparente e brilho suave, frase “Ideias Florescem” e apoio “Vamos descobrir juntos o que torna sua marca única e dar forma ao que você quer transmitir”, e convite “Explorar” para `#sobre`. Manter legibilidade e espaço no celular preservando a composição da fotografia e a animação aprovada.

- Logo do banner: usar a composição original enviada pela Emilly, sem redigitar o nome ou reorganizar símbolo e lettering. `logo-lysen.png` tem 977 × 1026 px, com desenho original preservado, contorno transparente limpo e brilho incorporado com margem. Não reaplicar filtros drop-shadow na imagem durante a escala; isso evita bordas de composição na entrada. Manter `icon.png` no menu.

- Movimento do banner: `banner-motion.js` usa a arte original e texturas auxiliares locais. Pausa fora da tela e em abas ocultas; com movimento reduzido, WebGL indisponível ou erro, mantém `banner2.webp` estático. Recorte central no computador e 72% no celular, igual ao fundo CSS.

- Entrada do banner: espera pelo primeiro quadro da animação, com limite de 1 segundo antes de revelar a alternativa estática. Fundo surge primeiro; logo, frase, apoio e convite “Explorar” entram juntos em um único grupo com opacidade e escala suave de frente para o lugar final. Sem espera com movimento reduzido, JavaScript desativado ou acesso direto por âncora.
- Atmosfera: depois da entrada conjunta, nome Lysen e textos ficam parados; as duas setas de “Explorar” se iluminam em sequência para baixo, ficando totalmente invisíveis quando apagadas. Somente as pétalas da logo se movem, como na última prévia aprovada (ritmo 1,04 rad/s e amplitude 1,55×, com bases ancoradas). Brilho incorporado ao PNG com margem transparente, sem filtros CSS na logo. Luz e sombra variam suavemente no mesmo shader WebGL, sem mídia adicional; movimentos contínuos pausam fora da tela e em aba oculta.

- Acabamento e sincronia: a entrada usa somente `.hero-reveal`; o movimento contínuo da logo usa `.hero-petals` com `logo-motion.js` e o atlas `logo-petals.png`. Não aplicar flutuação ao conjunto, aos textos ou ao botão. Luz e sombra têm variação um pouco mais perceptível em ciclos de aproximadamente 18–29 s; a geometria e a correnteza aprovadas são preservadas.

- Pétalas aprovadas: camadas originais separadas, desenhadas em canvas 2D com brilho e transparência preservados; nome e aro fixos. Atlas único `logo-petals.png`, sem vídeo ou GIF. Pausa fora da tela, em aba oculta e com movimento reduzido. `logo-lysen.png` continua como alternativa estática e nome acessível. A entrada aguarda o cenário e o primeiro quadro da logo, mantendo o limite de 1 segundo.

- Textos do banner aprovados pela Emilly: “Ideias Florescem” / “Vamos descobrir juntos o que torna sua marca única e dar forma ao que você quer transmitir” / “Explorar”. Preservar esta redação. Frase principal em Lysen Script; apoio e botão em Lysen Text, título e apoio centralizados em um bloco de largura compartilhada, com o convite “Explorar” centralizado abaixo, sem caixa, fundo ou contorno.

- Proporção do banner: “Ideias Florescem” em uma única linha; título e descrição seguem um bloco comum de 480 px no computador, adaptado ao celular. Apoio com texto de 22 px e convite “Explorar” com 25 px no computador; pelo menos 18 px no celular. Manter as dimensões e a animação da logo; manter a hierarquia e a legibilidade do conjunto.


- Navegação no fim do banner: opção 3 (Cascata) aprovada. “Explorar” em Lysen Text bege, sem caixa, com dois chevrons em SVG de 42 × 34 px. Iluminação sequencial em ciclo de 2 s, atraso de 0,3 s na segunda seta; opacidade zero entre os brilhos, sem linha escura residual. Divisória horizontal suave logo abaixo da descrição. Clicar leva à próxima seção, `#sobre`. A animação pausa fora da tela e em aba oculta; com movimento reduzido, as setas ficam estáticas e legíveis.

- Aba do navegador: título exatamente “Lysen”. Favicon branco sobre transparência em `favicon.png` (256 px) e `favicon.ico` (16, 32, 48 e 64 px), derivado do símbolo integral de `icon.png`, ampliado uniformemente para ocupar quase toda a largura do quadrado, sem deformar ou cortar o desenho. Margens transparentes mínimas e opacidade dos contornos ajustada em 16/32 px para legibilidade e URLs com versão para atualizar o cache. `icon.png` permanece bege no cabeçalho.
