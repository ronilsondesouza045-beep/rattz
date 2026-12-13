# Como é feito um cracked de jogo / loader — guia aberto

> Conteúdo educacional. Ban, detecção e consequências são risco de quem usa.
> Nada aqui é receita para atacar serviço de terceiros sem permissão.

Este é o guia que eu uso como base para analisar loaders, remover fluxo de licença
e montar mod menus. Está organizado do começo ao fim: recon, gate, bypass,
anti-tamper, HWID, mod menu, ferramentas e roadmap.

---

## 0. O que significa "crackear" aqui

- **Loader/cheat com KeyAuth**: remover a dependência do servidor de licença para o
  binário abrir e rodar sem key.
- **Mod menu**: construir (ou adaptar) o menu e as features — overlay, ESP, aimbot,
  hooks — em cima do jogo.
- Não é "quebrar" o jogo em si nem o servidor: é o fluxo de licença do cliente e a
  injeção/overlay.

---

## 1. Reconhecimento do binário

Antes de patchear qualquer byte, entenda o que você tem na mão.

1. **PE básico**: arquitetura (x86/x64), subsistema (GUI/console), seções, entropia,
   imports, TLS, manifest (admin?), assinatura.
2. **Strings**: procure por `keyauth`, `api/1.`, `ownerid`, `sessionid`, `secret`,
   `hwid`, mensagens de erro, URLs. Strings de UI costumam ficar em claro; strings
   de auth podem estar cifradas.
3. **Ofuscação de strings**: é comum achar blocos `movabs` + `xorps` em inicializadores
   estáticos. As duas metades (cifra e chave) ficam na pilha e o resultado vira uma
   `std::string` global. Dá para reconstruir offline lendo os imediatos.
4. **Bibliotecas**: libcurl estático, libsodium (assinatura ed25519), nlohmann/json,
   ImGui, D3D11. Isso já diz o tipo de auth.
5. **Funções de auth**: ache `init`, `login`, `register`, `license` e o objeto global
   da API. Use xrefs das strings e dos campos (`success`, `message`, `sessionid`).
6. **Fluxo de UI**: loader costuma ter tela de login/registro e um flag global que
   libera o caminho pós-login.

Ferramentas: PE-bear, CFF Explorer, IDA Free, Ghidra, x64dbg, capstone.

---

## 2. Achar o gate (a decisão)

O gate é o branch que separa "autenticado" de "tela de key".

- Ache o **flag** (byte em `.data`/BSS) que é setado no sucesso do login.
- Ache as leituras do flag e o branch:
  ```asm
  cmp byte ptr [rip + flag], 0
  jne caminho_pos_login
  ```
- Confirme o fluxo: no caminho pós-login o loader esconde a janela, procura o jogo,
  sobe threads, injeta.
- Teste com um patch mínimo: `jne` (75 xx) → `jmp` (EB xx). Se o resto do cheat não
  depender da sessão do servidor, já abre.

---

## 3. Bypass de licença — três níveis

1. **Branch patch** (mais simples): força o caminho pós-login. Funciona quando o cheat
   é local e o servidor só valida a key.
2. **Parser da resposta**: quando o cliente valida JSON/assinatura, force o retorno de
   sucesso no parser (`success = true`) ou pule a verificação.
3. **Emulação de servidor**: hosts/DNS + TLS local + endpoint fake. Mais trabalhoso
   (certificado, assinatura ed25519, nonce). Só quando o cliente realmente precisa de
   dados do servidor para rodar.

Regra prática: **patch local primeiro**. Emular servidor é o último recurso.

---

## 4. Anti-tamper e anti-debug

Loaders bons não morrem só no gate. Os truques comuns:

- **Watchdog por timeout**: se a auth não responde em N segundos, threads de checagem
  sobem e chamam `exit(13/14)`.
- **APIs resolvidas por hash**: PEB walk + FNV para achar `GlobalFindAtomA`,
  `GetFileAttributesA`, `exit` sem importar nada.
- **Artefatos**: um atom global e/ou um arquivo em `C:\ProgramData\...` que o fluxo
  normal cria; o watchdog confere e fecha se não existir.
- **Anti-Frida**: attach de instrumentação pode ser detectado e o processo fecha.

Como lidar:

- Xrefs no flag de resposta do request; ache waits de 45s e as threads criadas no
  timeout.
- Se for patch local, pule o spawn dos watchdogs ou force o branch de sucesso.
- Se for pesquisar dinamicamente, espere detecção; prefira estático + patch.

---

## 5. HWID

- Muitos loaders usam hash do próprio exe ou de arquivo do sistema como HWID.
- Trocar o binário muda o HWID; em bypass local isso não importa.
- **Keygen** exige o `secret` do seller, que não fica no cliente. Se o objetivo é
  gerar key, sem secret não dá — o caminho é bypass.

---

## 6. Como criar um mod menu (base)

### 6.1 Escolha do alvo / engine

- **UE4/UE5**: dump de SDK (`GObjects`, `GNames`, `UWorld`), pointer chains,
  `ProcessEvent`, UFunction.
- **Unity**: Mono/IL2CPP, dump de classes e métodos, hook de método.
- **GTA V / FiveM**: RAGE, natives, scripts; overlay externo ou interno.
- **Engine própria**: reversing de estruturas, offsets por build.

### 6.2 Overlay e input

- Hook em `IDXGISwapChain::Present` (D3D11/12) ou `wglSwapBuffers` (OpenGL).
- ImGui para o menu; janela layered/click-through para overlay externo.
- Input: `GetAsyncKeyState`, Raw Input ou hook de WndProc; toggle do menu.
- Timing: renderize no Present; lógica em thread separada com sleep curto.

### 6.3 Features

- **ESP**: world-to-screen, boxes, skeleton, nomes, distância.
- **Aimbot**: cálculo de ângulo, smoothing, FOV, prediction, visibility check.
- **Triggerbot / no-recoil / no-spread**: leitura de estado + input.
- **Teleport / speed / god**: escrita de posição/velocidade/flag.
- **External** (RPM/WPM + overlay) vs **internal** (DLL, manual map, hook).

### 6.4 Anti-cheat

- User-mode: EAC, BattlEye, VAC. Kernel: Vanguard.
- Handle stripping, module walk, thread hiding, driver assinado/manual map.
- Detecção comportamental e server-side existe; risco de ban é real.

---

## 7. Ferramentas

| área | ferramentas |
|---|---|
| reversing | IDA Free/Pro, Ghidra, x64dbg, WinDbg |
| instrumentação | Frida, Detours, MinHook |
| PE/strings | PE-bear, CFF Explorer, capstone, Python |
| overlay | ImGui, D3D11/12, DXGI |
| rede | mitmproxy, Wireshark, Burp |
| testes | VM, snapshot, conta descartável |

---

## 8. Roadmap de aprendizado

1. **Base**: C/C++ e ASM x64; Windows internals (PE, PEB, threads, handles).
2. **Reversing**: funções, strings, xrefs, structs, calling convention.
3. **Primeiro crack**: branch patch em binário de treino (sem servidor).
4. **Overlay**: ImGui + Present hook + ESP em jogo offline.
5. **SDK/offsets**: dump, pointer chain, aimbot.
6. **Anti-cheat**: estudo de evasão e detecção (com responsabilidade).
7. **Projeto próprio**: loader, auth local, build e testes.

---

## 9. Contato

- **Discord**: `roni_ofc`
- **GitHub**: https://github.com/ronilsondesouza045-beep
- **Site**: https://ronilsondesouza045-beep.github.io/rattz/

Quer aprender, tirar dúvida ou apoiar os projetos de jogos cracked? Chama no Discord.
