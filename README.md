# LYSEN · A Creative Sanctuary

**Site:** https://emillydesign.github.io/lysen/

Estúdio de **Emilly Pesamosca Urbano**, AI-Driven Designer Gráfico e Web. Sites e identidades visuais com design sensível, guiado por estratégia e acelerado por Inteligência Artificial.

## O nome
- **Ly:** assinatura pessoal, vem de Emilly.
- **Sen (泉):** em japonês, *fonte* ou *nascente de água*, o mesmo caractere de *onsen*.

LYSEN é uma **nascente criativa**: um lugar de origem, renovação e possibilidades, onde ideias encontram espaço para florescer. A água representa fluidez e movimento, a natureza representa crescimento e autenticidade, e o santuário é o espaço acolhedor onde tudo isso acontece.

## Paleta de cores
| Cor | Hex | Uso no site |
|---|---|---|
| Dark green | `#0A3323` | Fundo principal |
| Moss green | `#839958` | Detalhes, etiquetas e marcadores |
| Beige | `#F7F4D5` | Textos e seções claras |
| Rosy brown | `#D3968C` | Botões e destaques |
| Midnight green | `#105666` | Seções alternadas |

## Identidade visual
- **Vibe:** fresca, viva, natural e refrescante (nada quente ou doce).
- **Símbolos:** ninfeias (lírios-d'água), reflexos de luz na água, ondulações e formas orgânicas.
- **Tipografia:** Lysen Script Regular para títulos e Lysen Text Regular para textos. Fontes personalizadas hospedadas no próprio repositório (`LysenScript-Regular.woff` e `LysenText-Regular.woff`), com o mesmo padrão de letras e espaçamento em todas as palavras.
- **Banner:** arte nítida (`banner2.webp`) com animação WebGL aprovada de uma cachoeira na floresta com ninfeias, em tela cheia, com símbolo e nome Lysen luminosos ao centro, chamada de impacto e botão “Explorar possibilidades”, com camada suave de azul-petróleo e vagalumes de brilho suave e voo orgânico.
- **Cabeçalho:** símbolo sem o nome escrito, links de texto sem bordas ou fundos e barra de 64 px. Vagalumes decorativos ao fundo; menu expansível no celular. Movimento reduzido e pausas fora da tela são respeitados.

## Estrutura do site
1. **Banner** em tela cheia, com o menu escondido até rolar a página
2. **Sobre:** apresentação da Emilly e a história do nome
3. **Serviços:** entradas e planos
4. **Processo:** Conversa → Conceito → Criação → Florescer
5. **Trajetória:** experiência e formação
6. **Contato:** e-mail e LinkedIn

## Serviços e preços
**Para começar** (o valor é abatido se o cliente fechar um plano)
- Conceito de página: R$ 50
- Conceito de logo + busca de nome: R$ 75

**Planos**
- 🌱 **Nascente:** site simples a partir de 3 modelos base, personalizado. R$ 350
- 🪷 **Essência:** identidade visual (cores, logo e tipografia) para quem já tem nome e conceito, com até 3 rodadas de ajustes. R$ 350
- 🌊 **Santuário:** identidade visual + site integrado. R$ 600
- ✨ **Santuário Completo:** marca do zero (conceito, nome, logo, identidade), site de até 3 páginas + 3 posts promocionais. R$ 750

## Trajetória
- **AI-Driven Designer Gráfico e Web, SMW** (out/2026 até hoje)
- **Auxiliar de Design Gráfico e Web, SMW** (mai/2026 a out/2026)
- **Tecnóloga em Design Gráfico, UNINTER** (2024 a 2026)
- **Certificados UNINTER:** UX Design (2025) e Língua Inglesa (2024–2025)
- **Ferramentas:** Claude Code, Gemini, ChatGPT Codex, Lovable, GitHub

## Contato
- E-mail: lysen.estudio@gmail.com
- LinkedIn: https://www.linkedin.com/in/emillyurbano6257

## Pendências
- Seção de portfólio (quando houver projetos)

- Composição atual do banner: logo original completa em `logo-lysen.png` (nome acima do símbolo), com fundo transparente e brilho suave, frase “Ideias Florescem” e apoio “Vamos descobrir juntos o que torna sua marca única e dar forma ao que você quer transmitir”, e CTA para `#servicos`. Manter legibilidade e espaço no celular preservando a composição da fotografia e a animação aprovada.

- Logo do banner: usar a composição original enviada pela Emilly, sem redigitar o nome ou reorganizar símbolo e lettering. `logo-lysen.png` tem 977 × 1026 px, com desenho original preservado, contorno transparente limpo e brilho incorporado com margem. Não reaplicar filtros drop-shadow na imagem durante a escala; isso evita bordas de composição na entrada. Manter `icon.png` no menu.

- Movimento do banner: `banner-motion.js` usa a arte original e texturas auxiliares locais. Pausa fora da tela e em abas ocultas; com movimento reduzido, WebGL indisponível ou erro, mantém `banner2.webp` estático. Recorte central no computador e 72% no celular, igual ao fundo CSS.

- Entrada do banner: espera pelo primeiro quadro da animação, com limite de 1 segundo antes de revelar a alternativa estática. Fundo surge primeiro; logo, frase, apoio e botão entram juntos em um único grupo com opacidade e escala suave de frente para o lugar final. Sem espera com movimento reduzido, JavaScript desativado ou acesso direto por âncora.
- Atmosfera: depois da entrada conjunta, nome Lysen, textos e botão ficam parados. Somente as pétalas da logo se movem, como na última prévia aprovada (ritmo 1,04 rad/s e amplitude 1,55×, com bases ancoradas). Brilho incorporado ao PNG com margem transparente, sem filtros CSS na logo. Luz e sombra variam suavemente no mesmo shader WebGL, sem mídia adicional; movimentos contínuos pausam fora da tela e em aba oculta.

- Acabamento e sincronia: a entrada usa somente `.hero-reveal`; o movimento contínuo da logo usa `.hero-petals` com `logo-motion.js` e o atlas `logo-petals.png`. Não aplicar flutuação ao conjunto, aos textos ou ao botão. Luz e sombra têm variação um pouco mais perceptível em ciclos de aproximadamente 18–29 s; a geometria e a correnteza aprovadas são preservadas.

- Pétalas aprovadas: camadas originais separadas, desenhadas em canvas 2D com brilho e transparência preservados; nome e aro fixos. Atlas único `logo-petals.png`, sem vídeo ou GIF. Pausa fora da tela, em aba oculta e com movimento reduzido. `logo-lysen.png` continua como alternativa estática e nome acessível. A entrada aguarda o cenário e o primeiro quadro da logo, mantendo o limite de 1 segundo.

- Textos do banner aprovados pela Emilly: “Ideias Florescem” / “Vamos descobrir juntos o que torna sua marca única e dar forma ao que você quer transmitir” / “Explorar possibilidades”. Preservar esta redação. Frase principal em Lysen Script; apoio e botão em Lysen Text, centralizados com largura compartilhada entre título, descrição e botão, texto de apoio ampliado e entrelinhas mais compactas.
- Botão do banner: bege translúcido e perolado com texto verde, cantos orgânicos lembrando folha, altura mais delicada, sombra contida e luz discreta na interação; sem seta. Continua levando a `#servicos`, parado junto aos textos após a entrada. As pétalas e a animação aprovadas permanecem.

- Proporção do banner: “Ideias Florescem” em uma única linha; título, descrição e botão seguem um bloco comum de 480 px no computador, adaptado ao celular. Apoio e botão com texto de 22 px no computador; ambos com pelo menos 18 px no celular. Manter as dimensões e a animação da logo; remover o efeito de afunilamento entre descrição e botão.

- Botão fluido: mantém a largura do bloco e o texto alinhado e fixo, na mesma fonte e escala do apoio. `button-motion.js` desenha uma superfície orgânica de bege luminoso com texto verde, variação de contorno de até 1,25 px, reflexo contínuo e luz que percorre a borda. Área clicável de 58 px no computador e 50–54 px no celular; o desenho ocupa uma faixa mais fina dentro dela. Sem seta, GIF ou arquivo de vídeo. Pausa fora da tela, em aba oculta e com movimento reduzido. Preservar a logo como foco principal.
