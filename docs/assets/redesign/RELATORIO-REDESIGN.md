# RATTZ — Relatório do Redesign de Fundos

**Conceito:** `LOS SANTOS: GRAPHITE & EMBER` — preto grafite, cinza metálico/escovado,
luz âmbar-alaranjada e carmesim sobre capturas reais de GTA V/FiveM, com textura de
filme, névoa volumétrica e spots de luz. Componentes funcionais intactos.

- Repositório local: `C:\Users\ronis\Lunar\rattz`
- Branch do trabalho: `redesign-fundos-premium` (a partir de `main` em `45e8aed`)
- Tag do estado original: `original-v2.1-pre-redesign` (`45e8aed`)
- Backup integral: `C:\Users\ronis\Lunar\rattz-original-backup-20261216\docs` (17 arquivos, 16.046.826 bytes)
- Prévia visual (20 imagens antes/depois): `C:\Users\ronis\Lunar\rattz-preview-redesign\`
- Nada foi enviado ao GitHub (`git push` não executado). A versão publicada continua a original.

---

## Fase 1 — Auditoria

| Item | Resultado |
|---|---|
| Páginas | SPA de página única: `docs/index.html` (1.924 linhas → 1.998 após o redesign). Abas: `#tab-builds`, `#tab-jailbreak`, `#tab-politica`, `#tab-contato` + gate `#gate` |
| HTML | `docs/index.html` (CSS inline nas linhas 31–570; JS inline nas linhas 1613–1922 originais) |
| CSS | Inline no `<style>` (nenhum CSS externo antes do redesign) |
| JavaScript | IIFE inline: sessão (`localStorage`/`sessionStorage`, chave `rattz_session_v2`), login, modal de política, abas + `history.replaceState`, copiar, verificador SHA-256 via WebCrypto, parallax do mapa 3D (`#mapScene`/`#mapPlane`), reveal por `IntersectionObserver`, sombra do topbar, TOC ativo, realce/cópia/download/expandir do bloco PowerShell, toast |
| Fundos atuais | `assets/bg/login.jpg` (402 KB, `.gate-bg`), `assets/bg/hero.jpg` (145 KB, `.hero-bg` a 16% de opacidade), `assets/bg/map.jpg` (439 KB, `.map-plane` do mapa 3D), `body::before` (scanlines) e `body::after` (brilho radial verde) |
| Recursos externos | Google Fonts (Chakra Petch, Inter, JetBrains Mono), `assets/fonts/pricedown.ttf`; nenhuma biblioteca JS |
| Mapa existente | `.map-shell` / `.map-scene` / `#mapPlane` com `assets/bg/map.jpg` (CSS 3D + mousemove). **Não tocado** |
| Dependências entre páginas | Tudo em um documento; links de download relativos `download/*.zip`; `.nojekyll` presente; site servido em `/docs` |

Referências visuais auditadas: as 4 abas em desktop (1440×900) e mobile (390×844),
mais 1024×768 e 1920×1080. Screenshots "antes" em `rattz-preview-redesign\01,03,08,10`.

---

## Fase 2 — Proteção

1. Backup integral copiado para fora do repositório (`rattz-original-backup-20261216\docs`).
2. Tag `original-v2.1-pre-redesign` no commit `45e8aed`.
3. Branch exclusiva `redesign-fundos-premium` criada e usada para todo o trabalho.
4. **Arquivo existente modificado:** apenas `docs/index.html` — `+75 / −1` linhas, todas
   aditivas (link do CSS, bloco `#rxEnv` + botão de cenário, camadas de fundo dentro de
   contêineres de fundo já existentes, 3 `<script defer>` no fim). Nenhuma linha de
   lógica, markup funcional, ID, rota, hash ou texto foi alterada ou removida.
   A única linha substituída foi `<div class="hero-bg"></div>` (div vazia de fundo) por
   sua versão em camadas.
5. **Arquivos novos:** tudo em `docs/assets/redesign/`.
6. **Intocados:** `docs/assets/bg/*`, `docs/assets/panels/*`, `docs/assets/og.jpg`,
   `docs/assets/fonts/*`, `docs/download/*`, `.nojekyll`, `README.md`, `CRACKING.md`.
7. Nenhuma chave nova em `localStorage`/`sessionStorage`; o modo dia/noite vive só em memória.

---

## Fase 3 — Pesquisa e integração (GitHub + referências)

| Projeto | Licença | Decisão |
|---|---|---|
| [jaydickinson/free-gsap-effects](https://github.com/jaydickinson/free-gsap-effects) | MIT | **Usado como referência técnica** (Parallax Hero, Spotlight Background, Image Clip Reveal). Técnicas adaptadas: scrub em camadas, abertura por `clip-path` de 6 pontos + escala 1.14→1, spots que entram pelas coxias/cruzam/pousam e seguem o ponteiro com inércia, `gsap.matchMedia()` com ramo reduzido |
| [tkabalin/WebGL-Fluid-Background](https://github.com/tkabalin/WebGL-Fluid-Background) | MIT | **Avaliado, não embutido.** Simulação completa pesada (FBOs, bloom, sunrays). Substituída por shader WebGL1 único, sem three.js, com a mesma função (fundo interativo, movimento fluido discreto, luz e profundidade) adaptado à paleta RATTZ |
| [tsparticles/tsparticles](https://github.com/tsparticles/tsparticles) | MIT | **Avaliado, não incluído.** Desproporcional para ~30 partículas. Canvas 2D próprio com 34 motes (14 no mobile), ~25 fps, pausado fora das abas de conteúdo |
| [TSROW-Studio/Portfolio](https://github.com/TSROW-Studio/Portfolio) | MIT | **Referência de qualidade** (ritmo lento, fundo reativo ao cursor, apresentação premium). Nada copiado |
| [Atlas-Framework-FiveM/atlas_3dmap](https://github.com/Atlas-Framework-FiveM/atlas_3dmap) | MIT | **Só referência técnica.** Não instalado; mapa 3D existente preservado |
| gambiarraapi.cloud/marketplace/programas | — | Referência de linguagem visual (dark, contraste alto, acentos contidos). Nada copiado |

**Bibliotecas adicionadas:** só GSAP 3.15.1 + ScrollTrigger 3.15.1, vendorizados em
`docs/assets/redesign/vendor/` (73.357 B + 44.683 B, sem source map), licença GSAP
Standard (gratuita, inclusive comercial). Zero frameworks, zero build step.

**Imagens:** 5 capturas reais de GTA V/FiveM de 4 repositórios **MIT** (detalhe e commits
em `CREDITS.md`), recortadas, graduadas e exportadas em **AVIF + WebP** em 2 larguras.
Nenhuma imagem gerada por IA. Os arquivos originais do site ficaram no lugar.

---

## Fase 4 — Redesign implementado

### Identidade
- Paleta ambiente: `#050608` (void) · `#0a0c10` (grafite) · `#1a1f28` (aço) · `#8a93a0` (cinza) · `#ff6a1f` / `#ffab5e` (brasa) · `#b3181a` / `#e23a26` (carmesim) · `#ff9440` (sódio).
- Grade de cor das cenas (Python/NumPy): sombras puxadas para aço azulado, altas luzes para brasa/carmesim, curva de contraste, bloom gaussiano nos pontos de luz, vinheta e piso de preto (sem preto esmagado).
- Texturas: grão de filme (`grain.png`), metal escovado + microperfuração em máscara radial nas bordas, bokeh de luzes da cidade, linhas técnicas de blueprint na aba política, trilhos de horizonte no rodapé.
- **Componentes funcionais preservados:** botões, cards, tipografia, cores verdes/roxas, campos, formulários, textos e o mapa 3D continuam exatamente como eram; o redesign vive nas camadas atrás deles.

### Camadas entregues
1. **Ambiente global fixo (`#rxEnv`)** — base grafite com luzes ambiente; cena própria por aba (builds = brasa urbana + bokeh; política = aço frio + malha técnica; contato = calor de fim de tarde + bokeh); canvas WebGL de atmosfera; canvas de poeira/brasas; metal escovado; vinheta; grão. Oculto por completo no gate e na aba Jailbreak.
2. **WebGL atmosférico (`#rxGl`)** — shader GLSL único (pass full-screen, 3 oitavas de ruído com domain warp): névoa lenta + dois follow-spots (luz sódio + gel carmesim) que entram pelas laterais, cruzam sobre o herói e pousam, depois seguem o ponteiro com inércia e voltam ao repouso após 2,8 s. Resolução interna reduzida (≤ 920 px de largura no desktop, ≤ 520 no mobile), ~33 fps desktop / ~24 fps mobile, pausa em aba oculta, gate ou Jailbreak, `lostContext` → fallback CSS, `prefers-reduced-motion` → frame único estático.
3. **Poeira/brasas (`#rxDust`)** — 34 (14 mobile) partículas quentes subindo devagar, `lighter`, ~25 fps; desligado em movimento reduzido ou `saveData`.
4. **Gate/Login** — cena nova `gate-night` (skyline ao anoitecer com helicóptero e viaduto) com deriva lenta, raios volumétricos animados, gradiente de legibilidade (texto à esquerda, card à direita) e grade técnica em aço no lugar do verde.
5. **Hero (aba builds)** — palco full-bleed em camadas: foto noturna (`hero-night`, skyline aéreo + rodovias) ou diurna (`hero-day`, pinheiros/estrada/skyline) → luz de horizonte aditiva → névoa em deriva → primeiro plano (`-near`, faixa inferior ampliada com máscara) → raios diagonais → gradientes de legibilidade → spotlight que segue o cursor (variáveis CSS). Máscara de fusão na base elimina costura com a seção seguinte.
   - **Parallax Hero:** scrub no scroll em câmera (+7%), foto (−2,5%) e primeiro plano (−10%); deriva de cursor em X/Y na câmera + luz do hero.
   - **Image Clip Reveal:** entrada em polígono de 6 pontos (fechado na base → quadro aberto, 1,65 s, `expo.inOut`) + assentamento de escala 1,14→1 (2,5 s).
   - **Cenário dia/noite:** botão flutuante `CENÁRIO NOITE|DIA` (canto inferior esquerdo no desktop; abaixo do header à direita no mobile; some ao rolar além do hero, nas outras abas, no gate e no Jailbreak). Crossfade de 1,05 s + re-assentamento de escala; ambiente e palco acompanham (dia = aço + sol).
6. **Aba Política** — cabeçalho full-bleed com `policy-band` (Vinewood noturno, aço frio + brasa), revelação por clip lateral + escala, fade de fusão na base; palco da aba com brilho aço/carmesim, malha blueprint de 128/32 px e horizonte.
7. **Aba Contato** — cabeçalho full-bleed com `contact-band` (palmeiras e pôr do sol, marca d'água removida no recorte), luz brasa, revelação por clip + escala; palco com calor discreto, bokeh e horizonte.
8. **Fundo da aba builds / transições** — palco full-bleed com brasa urbana, bokeh em paralaxe, feixe diagonal e horizonte; faixa de horizonte no rodapé (desligada na aba Jailbreak); `body::before/::after` originais preservados.
9. **Aba Jailbreak** — **zero camadas novas**: ambiente oculto por estado + `:has()`, pseudo-elementos do rodapé desligados, nenhum script/animação atua nela.

### Isolamento e regras técnicas
- Todo seletor novo usa prefixo `rx-` ou `html[data-rx-*]`; nada de reescrever regras de componentes (somente overrides de fundo em `.gate`, `.gate-bg`, `.gate-grid`, `.hero-bg`, `.page-head`, `.foot`, `.panel` para contexto de empilhamento).
- JS observa o DOM com `MutationObserver` (classe do gate, `hidden` do app, classe dos painéis) e cliques em `[data-tab]`; não substitui nem envolve nenhum listener original.
- O refresh do ScrollTrigger espera a rolagem suave original de `showTab()` assentar no topo (para não cancelar o `scrollTo` nativo).
- HTML5 + CSS3 + JS vanilla; GitHub Pages sem build; `image-set()` com fallback WebP; `prefers-reduced-motion` respeitado em CSS e JS; `aria-pressed`/`aria-label` no botão de cenário; `aria-hidden` em todas as camadas decorativas.

---

## Fase 5 — Testes (executados em Chrome 158 headless via Puppeteer, 16/12/2026)

### 5.1 Regressão funcional (original × redesign, mesmo roteiro)
Script: `func.js` (fora do repositório). Resultado: **0 divergências funcionais**
(única diferença registrada: timestamp `t` da sessão, naturalmente diferente a cada login).

| Verificação | Original | Redesign |
|---|---|---|
| Hash de estrutura de 17 subárvores funcionais (`#gate`, `#loginForm`, `#policyModal`, `#topbar`, hero-copy, hero-map, stats, builds, how, log, doc-wrap, contact-grid, share-box, faq, `#tab-jailbreak`, foot-in, modal) | base | **idêntico** |
| Texto de gate, builds, política, contato, jailbreak, rodapé | base | **idêntico** |
| Login: modal de política ao enviar sem aceite, aceite, mostrar/ocultar senha, sessão em `localStorage`, reload mantém sessão, logout limpa sessão | ok | **idêntico** |
| Copiar hash (`data-copy`) | ok | **idêntico** |
| Parallax do mapa 3D (`--ry`/`--rx` no mousemove, reset no mouseleave) | ok | **idêntico** |
| Rolar ao topo ao trocar de aba a partir de scroll 1500 | y=0 | **y=0, hash e aba corretos** |
| Verificador SHA-256 com `Rattz-Panel.zip` real | `HASH CONFERE` | **`HASH CONFERE`** |
| Links do TOC (11 âncoras) | ok | **idêntico** |
| Abas: painel ativo, aba ativa, hash | ok | **idêntico** |
| Jailbreak: 6 spans `.cm`, 20 `.kw`, 32.608 chars no `#jbCode`, expandir/recolher, copiar, toast, download `lunar-install.ps1` (32.967 B) | ok | **idêntico** |
| Logout | ok | **idêntico** |
| Erros/avisos no console | 0 | **0** |

### 5.2 Jailbreak pixel-perfect
- Desktop 1440×900 e mobile 390×844, original × redesign: **diferença máxima = 0** em todos os pixels (1.296.000 e 329.160 pixels comparados).

### 5.3 Visual e responsividade (revisão `rev4`)
- Viewports: 1920×1080, 1440×900, 1024×768 e 390×844 (retrato).
- Gate, builds (noite, dia, cursor, rolagem 360/620/1250/2050/fim), política, contato e todas as páginas completas: legibilidade preservada, sem overflow horizontal, sem corte de texto novo, sem costura entre seções.
- Console limpo em todas as execuções (sem `pageerror`, sem `console.error`, sem request falho, sem HTTP ≥ 400).

### 5.4 Modos especiais
| Cenário | Resultado |
|---|---|
| `prefers-reduced-motion: reduce` | Sem clip/scrub/pointer; WebGL desenha 1 frame estático; hero e cenas completos (prévia 18) |
| WebGL indisponível | Classe `rx-no-gl`; canvas oculto; gradientes CSS + cenas mantêm o visual (prévia 19) |
| GSAP/ScrollTrigger ausentes (bloqueados) | Site e cenas funcionam; camadas estáticas completas; toggle funciona; jailbreak oculto por `:has()` |
| `redesign.js` ausente | CSS estático completo; gate/hero com cenas; jailbreak continua ocultando o ambiente via `:has()` |

### 5.5 Desempenho
- Gate: cena em AVIF **52,5 KB** (antes `login.jpg` **402,7 KB** → ~87% menor no primeiro quadro).
- Cenas do hero em AVIF: noturna 150,8 KB + near 29,4 KB; diurna 117,0 KB + near 49,6 KB (só baixadas uma vez, cacheadas).
- Página política: faixa 24,2 KB (AVIF) / contato: 48,3 KB (AVIF).
- Novos recursos no carregamento inicial do gate: CSS 33,9 KB + JS 29,7 KB + GSAP 73,4 KB + ScrollTrigger 44,7 KB (sem gzip) + cena 52,5 KB.
- WebGL em resolução interna reduzida e FPS limitado; poeira 2D leve; loops pausam em aba oculta, gate e Jailbreak; `contain: paint` nos palcos; imagens com `will-change` só onde animam.
- Peso total em disco de `docs/assets/redesign/`: 1.773.240 bytes (37 arquivos) incluindo todas as variantes AVIF+WebP, desktop+mobile, texturas, vendor e documentação — nenhuma variante é baixada sem necessidade (mobile usa `-1280`/`-960`).

---

## Fase 6 — Entrega

### Arquivos modificados
- `docs/index.html` (+75 / −1 linhas; somente adições de fundo e 3 scripts `defer`)

### Arquivos novos em `docs/assets/redesign/`
- `redesign.css` — todo o CSS de fundos (prefixo `rx-`)
- `redesign.js` — estado das abas, shader WebGL, poeira, GSAP/ScrollTrigger, toggle de cenário
- `vendor/gsap.min.js`, `vendor/ScrollTrigger.min.js`, `vendor/LICENSE-gsap.txt`
- `scenes/` — 28 arquivos (7 cenas × 2 larguras × AVIF/WebP):
  `gate-night-{1920,1280}`, `hero-night-{2240,1280}`, `hero-night-near-{1920,960}`,
  `hero-day-{1920,1280}`, `hero-day-near-{1920,960}`, `policy-band-{1920,960}`,
  `contact-band-{1600,960}`
- `textures/grain.png`, `textures/bokeh-city.webp`
- `CREDITS.md`, `RELATORIO-REDESIGN.md` (este arquivo)

### Efeitos implementados
Parallax Hero em camadas (scrub + cursor), Spotlight Background (WebGL: dois feixes com entrada cinematográfica, cruzamento, inércia e repouso), Image Clip Reveal (hero e cabeçalhos de política/contato), profundidade em imagens (primeiro plano separado, névoa, luz, máscaras de fusão), iluminação cinematográfica (bloom graduado, raios, horizonte, grão, vinheta), animações suaves de rolagem, alternância dia/noite, poeira/brasas ambientais.

### Confirmação de preservação
Login, cadastro/aceite de política, autenticação, sessões, usuários, senhas, `localStorage`/`sessionStorage`, página Jailbreak, jogos, hacks, programas, cards, downloads, links, instaladores, hashes SHA-256, APIs, backend, banco de dados, navegação, menus, botões, formulários, rotas e o mapa 3D existente **permanecem intactos** — comprovado por comparação de estrutura/texto, roteiro funcional e diff de pixels zero na aba Jailbreak. O redesign não foi publicado.

### Como revisar localmente
```
cd C:\Users\ronis\Lunar\rattz\docs
python -m http.server 8080
```
Abrir `http://localhost:8080`. Login: qualquer usuário/senha com a política marcada (gate local).
Prévias estáticas em `C:\Users\ronis\Lunar\rattz-preview-redesign\`.
