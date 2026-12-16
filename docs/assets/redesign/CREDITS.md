# RATTZ — Redesign de Fundos · Créditos, fontes e licenças

Todos os recursos adicionados pelo redesign vivem em `docs/assets/redesign/`.
Nenhum arquivo funcional do site foi alterado e nenhuma imagem foi gerada por IA.

## 1. Cenas (capturas reais de GTA V / FiveM)

Imagens de cenário usadas nos fundos, todas provenientes de repositórios
públicos com licença MIT. Cada cena foi recortada, redimensionada e recebeu
grade de cor própria (grafite/aço nas sombras, brasa/carmesim nas luzes,
bloom suave, vinheta e piso de preto) antes de ser exportada em AVIF + WebP.

| Arquivo(s) em `scenes/` | Origem | Repositório (licença) | Commit | Ajustes |
|---|---|---|---|---|
| `gate-night-1920/1280` | `TFRP_loadingscreen/background.jpg` (1920×1080) — skyline de Los Santos ao anoitecer com helicóptero e viaduto | [KingRich-TLFRP/TFRP_loadingscreen](https://github.com/KingRich-TLFRP/TFRP_loadingscreen) (MIT) | `4862578` | grade noturna brasa, bloom, vinheta |
| `hero-night-2240/1280`, `hero-night-near-1920/960` | `web/backgrounds/1.jpg` (3840×2160) — skyline aéreo noturno com rodovias | [project-error/pe-basicloading](https://github.com/project-error/pe-basicloading) (MIT) | `a6a8e18` | grade noturna, bloom, vinheta; faixa inferior (30%) recortada para a camada de primeiro plano |
| `hero-day-1920/1280`, `hero-day-near-1920/960` | `web/backgrounds/2.jpg` (1920×1080) — skyline diurno com pinheiros e estrada | [project-error/pe-basicloading](https://github.com/project-error/pe-basicloading) (MIT) | `a6a8e18` | grade diurna aço+âmbar, bloom, vinheta; faixa inferior para o primeiro plano |
| `policy-band-1920/960` | `html/assets/images/vinewood.png` (2560×1149) — colinas de Vinewood à noite | [D4isDAVID/loadscreen](https://github.com/D4isDAVID/loadscreen) (MIT) | `6247c4d` | recorte panorâmico, grade aço frio + brasa, bloom no letreiro |
| `contact-band-1600/960` | `img/background-4.jpg` (1920×1080) — palmeiras e pôr do sol em Los Santos | [marselo-4/loadingscreen](https://github.com/marselo-4/loadingscreen) (MIT) | `c058077` | recorte (remove marca d'água do canto), grade brasa, bloom, vinheta |

Formatos: cada cena existe em **AVIF** e **WebP**, em duas larguras (desktop e
mobile). O CSS usa `image-set()` com `type("image/avif")` / `type("image/webp")`
e um `background-image: url(.webp)` anterior como fallback universal.

### Texturas
- `textures/grain.png` — ruído mono 128×128 gerado proceduralmente (semente fixa `20261216`), tile de filme.
- `textures/bokeh-city.webp` — derivado da cena `hero-night` (recorte das luzes das rodovias reduzido a 192 px e reexposto com esticamento no CSS para virar bokeh suave).

### Arquivos originais preservados
`docs/assets/bg/login.jpg`, `docs/assets/bg/hero.jpg`, `docs/assets/bg/map.jpg`,
`docs/assets/panels/*`, `docs/assets/og.jpg`, `docs/assets/fonts/pricedown.ttf`
e os quatro ZIPs em `docs/download/` continuam intactos. O mapa 3D continua
usando `assets/bg/map.jpg` sem nenhuma alteração.

## 2. Bibliotecas JavaScript adicionadas

| Arquivo | Versão | Licença | Uso |
|---|---|---|---|
| `vendor/gsap.min.js` | 3.15.1 | GSAP Standard License (gratuita, inclusive comercial) | timelines, `matchMedia`, `quickTo`, `quickSetter`, ticker |
| `vendor/ScrollTrigger.min.js` | 3.15.1 | GSAP Standard License | parallax por scroll (scrub), refresh por aba |

Origem: pacote npm oficial `gsap@3.15.1` via jsDelivr, sem modificações.
Nenhum framework, bundler ou outra dependência foi instalado.

## 3. Referências analisadas (sem cópia de código/template)

- **[jaydickinson/free-gsap-effects](https://github.com/jaydickinson/free-gsap-effects)** (MIT) — lidos `README.md`, `START-HERE-AI.md`, CSS e JS de `parallax-hero`, `spotlight-background` e `image-clip-reveal`. Técnicas adaptadas: parallax em camadas com `ScrollTrigger` scrub, abertura por `clip-path` em polígono de 6 pontos com assentamento de escala, spots que entram pelas laterais, cruzam e seguem o ponteiro com inércia, ramo `prefers-reduced-motion` via `gsap.matchMedia()`.
- **[tkabalin/WebGL-Fluid-Background](https://github.com/tkabalin/WebGL-Fluid-Background)** (MIT, fork de PavelDoGreat/WebGL-Fluid-Simulation) — avaliado `webgl-fluid.js` + `config.json`. Descartado como simulação completa (framebuffers múltiplos, bloom/sunrays, alto custo em telas grandes e mobile). O papel de fundo interativo foi entregue por um shader único WebGL1 leve, sem three.js, com a mesma paleta contida.
- **[tsparticles/tsparticles](https://github.com/tsparticles/tsparticles)** (MIT) — avaliado e não incluído: ~30 motes ambientais não justificam o peso da biblioteca. Substituído por um canvas 2D próprio de ~14 KB (não minificado), com 34 partículas no desktop e 14 no mobile.
- **[TSROW-Studio/Portfolio](https://github.com/TSROW-Studio/Portfolio)** (MIT) — referência de qualidade premium (fundo WebGL reativo ao cursor, ritmo lento, tipografia forte). Nada foi copiado; o shader do RATTZ foi escrito do zero.
- **[Atlas-Framework-FiveM/atlas_3dmap](https://github.com/Atlas-Framework-FiveM/atlas_3dmap)** (MIT) — analisado apenas como referência técnica de mapa 3D de Los Santos. Não instalado; o mapa 3D atual do RATTZ permanece exatamente igual.
- **gambiarraapi.cloud/marketplace/programas** — referência de linguagem visual (dark, contraste alto, superfícies discretas, acentos contidos). Nenhum asset ou código utilizado.

## 4. O que é código original deste redesign
`redesign.css`, `redesign.js`, o shader GLSL do canvas atmosférico, o canvas de
poeira/brasas, a máscara de fusão entre seções e o controle de cenário
dia/noite foram escritos especificamente para o RATTZ.
