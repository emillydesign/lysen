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
- Fontes: Lysen Script Regular (títulos) + Lysen Text Regular (textos), hospedadas localmente em `LysenScript-Regular.woff` e `LysenText-Regular.woff`. Usar o mesmo desenho e espaçamento em todas as palavras, sem tratamento especial para “Lysen”. Logo: icon.png (símbolo bege transparente), favicon.png (símbolo rosé).
- Banner: `banner2.webp` estático e nítido, em tela cheia, com símbolo e nome Lysen luminosos ao centro, chamada de impacto e botão “Conhecer os planos”, com uma camada suave de azul-petróleo, preservando a cor da água, e vagalumes suaves desenhados em canvas; o menu só aparece depois de rolar além do banner.

## Preços (definidos pela Emilly, não alterar sem pedido)
- Entrada (abatidos ao fechar um plano): conceito de página R$ 50 · conceito de logo + nome R$ 75
- Planos: Nascente (site simples, 3 modelos) R$ 350 · Essência (identidade para quem já tem nome/conceito, até 3 ajustes) R$ 350 · Santuário (identidade + site) R$ 600 · Santuário Completo (tudo do zero + site até 3 páginas + 3 posts) R$ 750

## Contato
lysen.estudio@gmail.com · linkedin.com/in/emillyurbano6257 (nunca exibir cidade/endereço, telefone/WhatsApp ou e-mail pessoal)

## Animação do banner
- O GIF por deformação local da foto foi rejeitado: distorcia pedras, folhas e água e criava movimento de vai-e-volta. Não repetir essa abordagem nem publicar uma animação sem avaliar visualmente a naturalidade.
- Manter a imagem estática com a camada azul suave até existir uma animação convincente e aprovada. Não usar serviços externos sem autorização da usuária.

## Cabeçalho e atmosfera
- Barra fixa de 64 px: símbolo `icon.png` sem nome escrito, em destaque à esquerda; links de texto sem bordas ou fundos de botão. No celular, menu expansível sobreposto, sem alterar a altura da barra.
- Vagalumes no banner e atrás do menu, com abdômen luminoso alongado, asas discretas, brilho independente e voo em curvas suaves. Desenho local, sem bibliotecas externas; interrompido fora da tela, em aba oculta e com movimento reduzido. A fotografia permanece estática.

- O símbolo deve aparecer inteiro, com margem dentro da barra. Não usar imagem maior que a área disponível nem botões em cápsula ao redor dos links.

- `icon.png` foi recuperado da arte original completa, com as pontas das pétalas preservadas e margem transparente. O arquivo anterior já continha um corte no desenho; não reutilizar essa versão antiga.

- Composição atual do banner: logo original completa em `logo-lysen.png` (nome acima do símbolo), com fundo transparente e brilho suave, frase “Sua marca merece ser lembrada.”, texto de apoio sobre identidade visual e sites, e CTA para `#servicos`. Manter legibilidade e espaço no celular sem alterar a fotografia.

- Logo do banner: usar a composição original enviada pela Emilly, sem redigitar o nome ou reorganizar símbolo e lettering. `logo-lysen.png` tem 657 × 706 px, extraída localmente da referência com transparência. Manter `icon.png` no menu.
