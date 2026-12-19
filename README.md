# RATTZ // builds cracked + aprendizado — FiveM

Site estático (GitHub Pages) com builds cracked de FiveM/GTA V e o guia aberto de
como é feito o crack e como montar um mod menu.

- **Site:** https://ronilsondesouza045-beep.github.io/rattz/
- **Guia completo:** [CRACKING.md](CRACKING.md)
- **Discord:** `roni_ofc`
- **GitHub:** https://github.com/ronilsondesouza045-beep

## Builds

| build | arquivo | sha-256 (zip) |
|---|---|---|
| RATTZ PANEL | `docs/download/Rattz-Panel.zip` | `BF8EEFFE733845B25E126E8E16D3C867B99DC8006FC8A9DCF2CD4ACE03BA94BF` |
| STEAM MENU | `docs/download/Steam-SemKey.zip` | `24B91D555C691787D50F3673AB8B7522207E6A2E968597C63B8FBB93E3A743BE` |
| GOAT / RATINHO | `docs/download/Goat-SemKey.zip` | `904423A03A880A41C665D7058719959B39AE60A973DC4AE5122257F3FBB7025E` |
| NANAWARE 4.6.1 (BloodStrike) | `docs/download/NanaWare-4.6.1-cracked.zip` | `8599653C4E2B0B2901EA48AEDCDE1B175900DDB5A9A41232FA58A757F7845D25` |
| ETERNAL 3 (CS2) | `docs/download/Eternal-CS2-Panel-v2.zip` | `2F4C5AB7FDBABA00AB8E6067CAD2AF57A3A4D05AA213F78599D5F455988E0314` |
| SQUID EXT (FiveM) | `docs/download/Squid-Ext-Fixed.zip` | `EB5E4708400DB909FC0E6689A311DE5AF56E988AEAACF746EAFDBBC65BD295AD` |
| NOXUTFT 1.2.7 (TFT) | `docs/download/NoxuTFT-1.2.7-sem-paywall.zip` | `361C735883B20E20258B17972F6FC812F8FDA18642B96BDF45546D1216B52F53` |
| STOPPED SPOOFER (FiveM) | `docs/download/StoppedSpoofer-SemKey.zip` | `4612AD71520E9D56DE3C8F01B1323CACF087D4BD19402A623E5BABDE88920428` |
| PHANTOM MENU (FiveM) | `docs/download/PhantomAuto-v5.zip` | `90C0258E4CC3A491C80B01F9A4555CDE8A5359FEDC3540388D45AEDE54A79E06` |

Todas sem key. Hash público: confere antes de executar.

O gate da página é local e aceita qualquer usuário/senha (acesso livre); a aba **demo** toca o vídeo de demonstração do Eternal 3 em embed do YouTube (`GePQTDnXKrs`), sem sair da página.

## Como é feito

O guia detalhado está em **[CRACKING.md](CRACKING.md)**. Resumo do fluxo:

1. **Recon** do binário (PE, imports, strings, ofuscação, libs).
2. **Gate**: achar o flag e o branch que separa logado de tela de key.
3. **Bypass**: forçar o caminho pós-login; parser de resposta quando necessário.
4. **Anti-tamper**: achar timeouts/watchdogs e neutralizar o spawn ou o exit.
5. **Validação**: testar em ambiente controlado, com jogo aberto e sem alt-tab.

## Como criar um mod menu

Também no [CRACKING.md](CRACKING.md): engine/alvo, SDK e offsets, hook de Present,
overlay ImGui, ESP/aimbot, external vs internal, anti-cheat e roadmap de estudo.

## Quer aprender ou apoiar?

- **Discord:** `roni_ofc` — dúvidas, aprendizado e apoio aos projetos.
- **GitHub:** https://github.com/ronilsondesouza045-beep
- **Site:** https://ronilsondesouza045-beep.github.io/rattz/

A ideia é abrir o conhecimento: quem quer aprender cracked, reversing e mod menu
pode chamar. Quem quiser apoiar os projetos de jogos cracked também.

## Estrutura do repo

```
docs/
  index.html                 ← página completa (CSS/JS embutidos)
  .nojekyll                  ← desliga o Jekyll
  download/
    Rattz-Panel.zip          ← painel + Rattz-Min + .bat + LEIA-ME
    Steam-SemKey.zip         ← Steam sem key + LEIA-ME
    Goat-SemKey.zip          ← Goat/Ratinho sem key + LEIA-ME
    NanaWare-4.6.1-cracked.zip ← NanaWare 4.6.1 (BloodStrike) + LEIA-ME
    Eternal-CS2-Panel-v2.zip ← Eternal 3 (CS2) v2 sem key: launcher + proxy winhttp.dll + payload + LEIA-ME
    Squid-Ext-Fixed.zip       ← Squid Ext (FiveM) crack CodeNexus: Fivem-Loader.exe + source + LEIA-ME
    NoxuTFT-1.2.7-sem-paywall.zip ← NoxuTFT 1.2.7 (TFT) sem paywall + gamedata offline: exe + INSTALAR.bat + LEIA-ME
    StoppedSpoofer-SemKey.zip ← Stopped Spoofer (FiveM/HWID) sem key: StoppedSpooferLauncher.exe + loader.exe + certs + LEIA-ME
    PhantomAuto-v5.zip        ← Phantom Menu (FiveM) + PhantomAuto v5: loader + .config + validade 20.000 dias em memória (conta/chave própria) + LEIA-ME
  assets/panels/             ← prints dos painéis (eternal.webp = arte do card/aba demo)
CRACKING.md                  ← guia: crack de loader e mod menu
README.md
.gitignore
```

## Publicar (GitHub Pages)

1. O site é servido da branch `main`, pasta `/docs`.
2. Em **Settings → Pages** → Source: Deploy from a branch → `main` + `/docs`.
3. Em ~1 minuto: `https://ronilsondesouza045-beep.github.io/rattz/`.

## Atualizar uma build

1. Regenere o ZIP com o binário e o `LEIA-ME.txt`.
2. Substitua em `docs/download/`.
3. Atualize tamanho + SHA-256 no card e na tabela da política (`docs/index.html`).
4. `git add -A && git commit -m "build vX" && git push`.

## Observações

- ZIPs ficam abaixo do limite do GitHub sem LFS.
- Repos com binários de game-cheat podem receber strike da moderação do GitHub.
  Se o repo cair, mantenha o site e mova o download para um mirror externo.
- Não commite caminhos pessoais (`C:\Users\...`) na página.
