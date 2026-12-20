/* =====================================================================
   RATTZ // REDESIGN DE FUNDOS — motor das camadas visuais
   Arquivo isolado. Nao le nem escreve sessao, login, storage, hashes,
   downloads ou qualquer estado funcional do site: so observa qual aba
   esta ativa para trocar o ambiente e animar os fundos.
   Dependencias opcionais: GSAP 3.15 + ScrollTrigger (vendor local).
   ===================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var doc = document;
  var win = window;

  root.classList.add("rx-on");

  var reduceQuery = win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var fineQuery = win.matchMedia ? win.matchMedia("(hover: hover) and (pointer: fine)") : null;
  var reduce = !!(reduceQuery && reduceQuery.matches);
  var fine = !!(fineQuery && fineQuery.matches);

  function isMobileView() {
    return win.innerWidth <= 760 || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
  }
  function clamp(v, a, b) {
    return v < a ? a : (v > b ? b : v);
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function prefersSaveData() {
    var c = navigator.connection;
    return !!(c && c.saveData);
  }

  var TABS = ["builds", "politica", "contato", "demo", "jailbreak", "apk"];
  var gateEl = doc.getElementById("gate");
  var appEl = doc.getElementById("app");
  var panels = Array.prototype.slice.call(doc.querySelectorAll(".panel"));
  var stateHooks = [];
  var state = "";

  function onState(fn) {
    stateHooks.push(fn);
  }

  function computeState() {
    if (gateEl && !gateEl.classList.contains("gone")) return "gate";
    if (appEl && appEl.hidden) return "gate";
    var active = doc.querySelector(".panel.active");
    var name = active && active.id ? active.id.replace(/^tab-/, "") : "builds";
    return TABS.indexOf(name) >= 0 ? name : "builds";
  }

  function syncState(force) {
    var next = computeState();
    if (!force && next === state) return;
    var prev = state;
    state = next;
    root.setAttribute("data-rx-state", next);
    for (var i = 0; i < stateHooks.length; i++) {
      try { stateHooks[i](next, prev); } catch (e) { /* camada visual nunca derruba a pagina */ }
    }
  }

  /* ==================================================================
     1. CONTROLE DE CENARIO (DIA / NOITE) — apenas cena do hero
     ================================================================== */
  var modeState = { mode: "night" };

  function initSceneToggle() {
    var btn = doc.getElementById("rxSceneToggle");
    if (!btn) return;
    function apply(mode) {
      modeState.mode = mode === "day" ? "day" : "night";
      root.setAttribute("data-rx-mode", modeState.mode);
      var isDay = modeState.mode === "day";
      btn.setAttribute("aria-pressed", isDay ? "true" : "false");
      btn.setAttribute("aria-label", isDay ? "Cenario diurno ativo. Alternar para noturno" : "Cenario noturno ativo. Alternar para diurno");
      btn.setAttribute("title", isDay ? "Cenario: dia — clique para noite" : "Cenario: noite — clique para dia");
    }
    apply("night");
    btn.addEventListener("click", function () {
      var next = modeState.mode === "day" ? "night" : "day";
      apply(next);
      try {
        win.dispatchEvent(new CustomEvent("rx:mode", { detail: { mode: next } }));
      } catch (e) { /* navegadores antigos */ }
    });
  }

  /* ==================================================================
     2. ACOMPANHAMENTO DO ESTADO DA PAGINA (gate / abas)
     ================================================================== */
  function initStateObserver() {
    if (win.MutationObserver) {
      var mo = new MutationObserver(function () { syncState(false); });
      if (gateEl) mo.observe(gateEl, { attributes: true, attributeFilter: ["class"] });
      if (appEl) mo.observe(appEl, { attributes: true, attributeFilter: ["hidden"] });
      panels.forEach(function (p) { mo.observe(p, { attributes: true, attributeFilter: ["class"] }); });
    }
    /* rede de seguranca: cliques em abas tambem sincronizam */
    doc.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest("[data-tab],[data-tab-link]") : null;
      if (t) win.setTimeout(function () { syncState(false); }, 0);
    }, true);
  }

  /* ==================================================================
     3. WEBGL — atmosfera volumetrica (haze + dois follow-spots)
     Inspirado no Spotlight Background (GSAP Vault, MIT) e no shader
     reativo a cursor do TSROW Studio (MIT); escrito como shader unico
     WebGL1 sem three.js para manter o peso baixo.
     ================================================================== */
  function initAtmosphere() {
    var canvas = doc.getElementById("rxGl");
    if (!canvas) return;

    var opts = {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
      powerPreference: "low-power"
    };
    var gl = null;
    try {
      gl = canvas.getContext("webgl", opts) || canvas.getContext("experimental-webgl", opts);
    } catch (e) { gl = null; }

    if (!gl) {
      root.classList.add("rx-no-gl");
      return;
    }

    var VERT = [
      "attribute vec2 a_pos;",
      "void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }"
    ].join("\n");

    var FRAG = [
      "#ifdef GL_FRAGMENT_PRECISION_HIGH",
      "precision highp float;",
      "#else",
      "precision mediump float;",
      "#endif",
      "uniform vec2 u_res;",
      "uniform float u_time;",
      "uniform vec2 u_key;",
      "uniform vec2 u_gel;",
      "uniform float u_aspect;",
      "float hash21(vec2 p){",
      "  p = fract(p * vec2(123.34, 456.21));",
      "  p += dot(p, p + 45.32);",
      "  return fract(p.x * p.y);",
      "}",
      "float vnoise(vec2 p){",
      "  vec2 i = floor(p);",
      "  vec2 f = fract(p);",
      "  f = f * f * (3.0 - 2.0 * f);",
      "  float a = hash21(i);",
      "  float b = hash21(i + vec2(1.0, 0.0));",
      "  float c = hash21(i + vec2(0.0, 1.0));",
      "  float d = hash21(i + vec2(1.0, 1.0));",
      "  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);",
      "}",
      "float fbm3(vec2 p){",
      "  float v = 0.0;",
      "  float a = 0.5;",
      "  for (int i = 0; i < 3; i++){",
      "    v += a * vnoise(p);",
      "    p = p * 2.04 + vec2(13.7, 7.1);",
      "    a *= 0.5;",
      "  }",
      "  return v;",
      "}",
      "float beam(vec2 uv, vec2 hit, float spread){",
      "  vec2 src = vec2(mix(0.5, hit.x, 0.42), 1.16);",
      "  vec2 hitV = (hit - src) * vec2(u_aspect, 1.0);",
      "  float len = max(length(hitV), 1e-4);",
      "  vec2 dir = hitV / len;",
      "  vec2 v = (uv - src) * vec2(u_aspect, 1.0);",
      "  float along = dot(v, dir);",
      "  float side = abs(v.x * dir.y - v.y * dir.x);",
      "  float coneW = 0.03 + spread * max(along, 0.0) * 0.58;",
      "  float cone = smoothstep(coneW, 0.0, side) * step(0.0, along) * exp(-along * 1.2);",
      "  vec2 dv = (uv - hit) * vec2(u_aspect, 1.0);",
      "  float pool = exp(-dot(dv, dv) * 9.0);",
      "  float core = exp(-dot(dv, dv) * 38.0);",
      "  return cone * 0.36 + pool * 0.60 + core * 0.24;",
      "}",
      "void main(){",
      "  vec2 uv = gl_FragCoord.xy / u_res;",
      "  float t = u_time;",
      "  vec2 q = vec2((uv.x - 0.5) * u_aspect, uv.y - 0.5) * 2.6;",
      "  vec2 flow = vec2(t * 0.021, -t * 0.012);",
      "  float warp = fbm3(q * 0.72 - flow * 0.6);",
      "  float w = fbm3(q + flow + vec2(warp, warp * 0.35) * 0.85);",
      "  float h = smoothstep(0.30, 0.86, w);",
      "  float low = smoothstep(1.08, 0.12, uv.y);",
      "  h *= 0.42 + 0.58 * low;",
      "  float key = beam(uv, u_key, 0.46);",
      "  float gel = beam(uv, u_gel, 0.40);",
      "  float smokeKey = 0.40 + 0.78 * h;",
      "  float smokeGel = 0.36 + 0.82 * (1.0 - h * 0.5);",
      "  vec3 keyCol = vec3(1.00, 0.48, 0.19);",
      "  vec3 gelCol = vec3(0.85, 0.14, 0.09);",
      "  vec3 steel  = vec3(0.21, 0.30, 0.46);",
      "  vec3 col = keyCol * key * smokeKey * 0.56 + gelCol * gel * smokeGel * 0.46;",
      "  vec3 hazeCol = mix(gelCol, keyCol, smoothstep(0.10, 0.90, uv.x + (w - 0.5) * 0.30));",
      "  col += hazeCol * h * 0.10;",
      "  col += steel * smoothstep(0.55, 0.0, uv.y) * 0.10;",
      "  float dither = hash21(gl_FragCoord.xy + fract(t) * 57.0) - 0.5;",
      "  col += dither * 0.016;",
      "  gl_FragColor = vec4(max(col, 0.0), 1.0);",
      "}"
    ].join("\n");

    function compile(type, src) {
      var sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    var vs = compile(gl.VERTEX_SHADER, VERT);
    var fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) { root.classList.add("rx-no-gl"); return; }

    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { root.classList.add("rx-no-gl"); return; }
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var locPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    var U = {
      res: gl.getUniformLocation(prog, "u_res"),
      time: gl.getUniformLocation(prog, "u_time"),
      key: gl.getUniformLocation(prog, "u_key"),
      gel: gl.getUniformLocation(prog, "u_gel"),
      aspect: gl.getUniformLocation(prog, "u_aspect")
    };

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 1);

    var started = false;
    var activeByState = false;
    var animate = !reduce;
    var raf = 0;
    var running = false;
    var entranceStart = 0;
    var clock = 0;
    var lastTs = 0;
    var sizeW = 0, sizeH = 0;

    /* idle: par de spots descansando na area do titulo do hero */
    var lamps = { ax: 0.27, ay: 0.66, bx: 0.36, by: 0.60 };
    var pointer = { x: 0.5, y: 0.5, last: -1e9 };

    function resizeCanvas() {
      var mobile = isMobileView();
      /* largura alvo em px de shader; altura proporcional a viewport */
      var w = Math.max(220, Math.round(Math.min(win.innerWidth, mobile ? 520 : 920)));
      var h = Math.max(140, Math.round(w * (win.innerHeight / Math.max(1, win.innerWidth))));
      if (w !== sizeW || h !== sizeH) {
        sizeW = w; sizeH = h;
        canvas.width = w;
        canvas.height = h;
      }
    }

    function onResize() {
      resizeCanvas();
      if (activeByState && !animate) drawStatic();
    }

    function updateLamps(now, dt) {
      var t = now * 0.001;
      var idleT = now - pointer.last;
      var kx = 0.27 + Math.sin(t * 0.21) * 0.04 + Math.sin(t * 0.57) * 0.012;
      var ky = 0.66 + Math.cos(t * 0.17) * 0.028;
      var gx = 0.36 + Math.sin(t * 0.17 + 1.7) * 0.05;
      var gy = 0.60 + Math.cos(t * 0.23 + 0.6) * 0.032;
      if (pointer.last > 0 && idleT < 2800) {
        var k = clamp(idleT / 520, 0, 1);
        kx = lerp(kx, pointer.x + 0.02, k);
        ky = lerp(ky, pointer.y + 0.03, k);
        gx = lerp(gx, pointer.x - 0.07, k);
        gy = lerp(gy, pointer.y - 0.05, k);
      }
      var damp = 1 - Math.exp(-dt * 2.9);
      lamps.ax += (kx - lamps.ax) * damp;
      lamps.ay += (ky - lamps.ay) * damp;
      lamps.bx += (gx - lamps.bx) * damp;
      lamps.by += (gy - lamps.by) * damp;
    }

    function drawScene(now, withEntrance) {
      resizeCanvas();
      gl.viewport(0, 0, sizeW, sizeH);
      var ax = lamps.ax, ay = lamps.ay, bx = lamps.bx, by = lamps.by;
      if (withEntrance && entranceStart > 0) {
        var e = clamp((now - entranceStart) / 3000, 0, 1);
        if (e < 1) {
          var s = e * e * (3 - 2 * e);
          var inv = 1 - s;
          var cross = Math.sin(Math.PI * s);
          /* spots entram pelas coxias, cruzam sobre o titulo e pousam */
          ax = lamps.ax + inv * -0.62 + cross * 0.42;
          ay = lamps.ay + inv * 0.10;
          bx = lamps.bx + inv * 0.62 - cross * 0.40;
          by = lamps.by + inv * 0.12;
        }
      }
      gl.uniform2f(U.res, sizeW, sizeH);
      gl.uniform1f(U.time, clock);
      gl.uniform1f(U.aspect, sizeW / sizeH);
      gl.uniform2f(U.key, ax, ay);
      gl.uniform2f(U.gel, bx, by);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function drawStatic() {
      /* um unico frame: spots pousados, haze parado (prefers-reduced-motion) */
      clock = 11.5;
      lamps.ax = 0.27; lamps.ay = 0.66; lamps.bx = 0.36; lamps.by = 0.60;
      drawScene(0, false);
    }

    function tick(ts) {
      if (!running) return;
      raf = win.requestAnimationFrame(tick);
      var dt = lastTs ? Math.min(0.06, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      var minGap = isMobileView() ? 40 : 30; /* ~24fps mobile / ~33fps desktop */
      if (ts - (tick.last || 0) < minGap && dt < 0.09) return;
      tick.last = ts;
      clock += dt;
      updateLamps(ts, dt);
      drawScene(ts, true);
    }

    function startLoop() {
      if (running || !activeByState || !animate || doc.hidden) return;
      running = true;
      lastTs = 0;
      tick.last = 0;
      raf = win.requestAnimationFrame(tick);
    }
    function stopLoop() {
      running = false;
      if (raf) win.cancelAnimationFrame(raf);
      raf = 0;
    }

    function setActive(active) {
      activeByState = active;
      if (active) {
        if (!started) {
          started = true;
          entranceStart = (win.performance && performance.now ? performance.now() : Date.now());
        }
        if (animate) startLoop(); else drawStatic();
      } else {
        stopLoop();
      }
    }

    win.addEventListener("pointermove", function (e) {
      if (!activeByState || e.pointerType === "touch") return;
      pointer.x = clamp(e.clientX / Math.max(1, win.innerWidth), 0, 1);
      pointer.y = clamp(1 - e.clientY / Math.max(1, win.innerHeight), 0, 1);
      pointer.last = win.performance && performance.now ? performance.now() : Date.now();
    }, { passive: true });

    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden) stopLoop(); else if (activeByState && animate) startLoop();
    });

    var resizeTimer = 0;
    win.addEventListener("resize", function () {
      win.clearTimeout(resizeTimer);
      resizeTimer = win.setTimeout(onResize, 160);
    }, { passive: true });

    canvas.addEventListener("webglcontextlost", function (e) {
      if (e && e.preventDefault) e.preventDefault();
      stopLoop();
      root.classList.add("rx-no-gl");
    }, false);

    onState(function (next, prev) {
      var active = next !== "gate" && next !== "jailbreak";
      if (prev === "gate" && active) {
        /* reabre o pano: spots entram de novo ao sair do gate */
        entranceStart = win.performance && performance.now ? performance.now() : Date.now();
      }
      if (active !== activeByState) setActive(active);
    });

    if (reduceQuery) {
      var onReduce = function () {
        reduce = reduceQuery.matches;
        animate = !reduce;
        if (!animate) { stopLoop(); if (activeByState) drawStatic(); }
        else if (activeByState) startLoop();
      };
      if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce);
    }
  }

  /* ==================================================================
     4. POEIRA / BRASAS — canvas 2D minúsculo (substitui TSParticles:
     ~30 motes lentos, sem biblioteca, pausado fora das abas de conteudo)
     ================================================================== */
  function initDust() {
    var canvas = doc.getElementById("rxDust");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (reduce || prefersSaveData()) return;

    var dpr = Math.min(win.devicePixelRatio || 1, 1.5);
    var w = 0, h = 0;
    var motes = [];
    var raf = 0;
    var running = false;
    var activeByState = false;
    var last = 0;
    var clock = 0;
    var acc = 0;

    function seed() {
      var n = isMobileView() ? 14 : 34;
      motes = [];
      for (var i = 0; i < n; i++) {
        var warm = Math.random() < 0.64;
        motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.55 + Math.random() * 1.75,
          vy: 0.006 + Math.random() * 0.022,
          vx: (Math.random() - 0.5) * 0.012,
          phase: Math.random() * Math.PI * 2,
          sway: 0.004 + Math.random() * 0.011,
          a: 0.07 + Math.random() * 0.26,
          rgb: warm ? "255,150,84" : "255,92,58"
        });
      }
    }

    function resize() {
      w = Math.max(1, win.innerWidth);
      h = Math.max(1, win.innerHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        var x = (m.x + Math.sin(m.phase + clock * m.sway * 6) * 0.012 + clock * m.vx) * w;
        var y = (1 - ((m.y + clock * m.vy) % 1)) * h;
        ctx.beginPath();
        ctx.fillStyle = "rgba(" + m.rgb + "," + m.a.toFixed(3) + ")";
        ctx.arc(x, y, m.r, 0, 6.2832);
        ctx.fill();
      }
    }

    function tick(ts) {
      if (!running) return;
      raf = win.requestAnimationFrame(tick);
      var dt = last ? Math.min(0.08, (ts - last) / 1000) : 0.016;
      last = ts;
      acc += dt;
      if (acc < 0.04) return; /* ~25fps */
      clock += acc;
      acc = 0;
      draw();
    }

    function start() {
      if (running || !activeByState || doc.hidden) return;
      running = true;
      last = 0;
      raf = win.requestAnimationFrame(tick);
    }
    function stop() {
      running = false;
      if (raf) win.cancelAnimationFrame(raf);
      raf = 0;
    }

    seed();
    resize();
    win.addEventListener("resize", function () {
      resize();
      if (!running) draw();
    }, { passive: true });
    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden) stop(); else if (activeByState) start();
    });
    onState(function (next) {
      var active = next !== "gate" && next !== "jailbreak";
      activeByState = active;
      if (active) start(); else { stop(); }
    });
  }

  /* ==================================================================
     5. MOVIMENTO CINEMATOGRAFICO (GSAP + ScrollTrigger)
     - Parallax Hero em camadas (scrub + deriva de cursor)
     - Image Clip Reveal no hero e nos cabecalhos de pagina
     - Profundidade / paralaxe nos palcos de fundo
     Sem GSAP (ou com prefers-reduced-motion), o CSS entrega a cena
     completa e estatica.
     ================================================================== */
  function initMotion() {
    var gsap = win.gsap;
    var ST = win.ScrollTrigger;
    if (!gsap || !ST) return;

    var hero = doc.querySelector(".hero");
    var heroBg = hero ? hero.querySelector(".hero-bg") : null;
    var photo = heroBg ? heroBg.querySelector(".rx-hero__photo") : null;
    var camera = heroBg ? heroBg.querySelector(".rx-hero__camera") : null;
    var shots = heroBg ? heroBg.querySelectorAll(".rx-hero__shot") : [];
    var nears = heroBg ? heroBg.querySelectorAll(".rx-hero__near") : [];
    var heroSpot = { tx: 30, ty: 26, cx: 30, cy: 26, alive: false };
    var ctors = [];
    var tickerFn = null;
    var heroIntro = null;
    var heroTweenTargets = [];
    var destroyed = false;

    function cleanup() {
      destroyed = true;
      if (heroIntro) heroIntro.kill();
      if (tickerFn) gsap.ticker.remove(tickerFn);
      ctors.forEach(function (c) { try { c.revert(); } catch (e) {} });
      ctors = [];
      if (ST.getAll) ST.getAll().forEach(function (t) { try { t.kill(); } catch (e) {} });
      var clearList = [];
      if (photo) clearList.push(photo);
      if (camera) clearList.push(camera);
      Array.prototype.forEach.call(shots, function (s) { clearList.push(s); });
      Array.prototype.forEach.call(nears, function (n) { clearList.push(n); });
      clearList = clearList.concat(heroTweenTargets);
      if (clearList.length) gsap.set(clearList, { clearProps: "all" });
      if (heroBg) {
        heroBg.style.removeProperty("--rx-mx");
        heroBg.style.removeProperty("--rx-my");
      }
      doc.querySelectorAll(".rx-head-stage__img").forEach(function (img) {
        gsap.set(img, { clearProps: "all" });
      });
      doc.querySelectorAll(".rx-panel-stage [style]").forEach(function (el) {
        if (el.classList.contains("rx-panel-stage__bokeh")) gsap.set(el, { clearProps: "all" });
      });
    }

    function playHeroIntro() {
      if (!photo || !state || state !== "builds") return;
      if (heroIntro) heroIntro.kill();
      var closed = "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%, 0% 100%, 0% 100%)";
      var open = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 100%, 0% 100%)";
      heroIntro = gsap.timeline({ defaults: { overwrite: "auto" } });
      heroIntro.fromTo(photo,
        { clipPath: closed, opacity: 0.35 },
        { clipPath: open, opacity: 1, duration: 1.65, ease: "expo.inOut" }, 0);
      if (shots.length) {
        heroIntro.fromTo(shots,
          { scale: 1.14 },
          { scale: 1, duration: 2.5, ease: "power2.out" }, 0);
      }
    }

    function revealHead(tab) {
      var panel = doc.getElementById("tab-" + tab);
      if (!panel) return;
      var img = panel.querySelector(".rx-head-stage__img");
      if (!img) return;
      gsap.killTweensOf(img);
      var full = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
      var closed = "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)";
      gsap.fromTo(img,
        { clipPath: closed, scale: 1.12 },
        { clipPath: full, scale: 1, duration: 1.5, ease: "expo.out", clearProps: "clipPath" });
    }

    /* ---- contexto 1: tudo que depende de movimento (desktop + mobile) ---- */
    var mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", function () {
      gsap.registerPlugin(ST);

      /* parallax do hero no scroll (camadas separadas = sem conflito) */
      if (hero && camera) {
        var heroTl = gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true
          }
        });
        heroTl.fromTo(camera, { yPercent: 0 }, { yPercent: 7, ease: "none" }, 0);
        if (photo) heroTl.fromTo(photo, { yPercent: 0 }, { yPercent: -2.5, ease: "none" }, 0);
        if (nears.length) heroTl.fromTo(nears, { yPercent: 0 }, { yPercent: -10, ease: "none" }, 0);
      }

      /* paralaxe dos bokehs internos das abas */
      doc.querySelectorAll(".rx-panel-stage__bokeh").forEach(function (el) {
        var panel = el.parentElement && el.parentElement.parentElement;
        if (!panel) return;
        gsap.fromTo(el, { yPercent: -6 }, {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: panel,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true
          }
        });
      });

      /* paralaxe do ambiente fixo (camadas com data-rx-depth) */
      var envLayers = Array.prototype.slice.call(doc.querySelectorAll(".rx-env [data-rx-depth]"));
      if (envLayers.length) {
        var setters = envLayers.map(function (el) {
          var d = parseFloat(el.getAttribute("data-rx-depth")) || 0;
          var setY = gsap.quickSetter(el, "y", "px");
          return { depth: d, setY: setY, last: 0 };
        });
        ST.create({
          start: 0,
          end: "max",
          onUpdate: function () {
            var y = win.pageYOffset || doc.documentElement.scrollTop || 0;
            for (var i = 0; i < setters.length; i++) {
              var s = setters[i];
              var off = clamp(-y * s.depth, -72, 72);
              if (Math.abs(off - s.last) > 0.15) {
                s.last = off;
                s.setY(off);
              }
            }
          }
        });
      }

      /* deriva de cursor no hero (so ponteiro fino) */
      if (hero && heroBg && camera) {
        var camX = gsap.quickTo(camera, "x", { duration: 1.0, ease: "power3" });
        var camY = gsap.quickTo(camera, "y", { duration: 1.0, ease: "power3" });
        win.addEventListener("pointermove", function (e) {
          if (state !== "builds" || !fine || e.pointerType === "touch") return;
          var r = hero.getBoundingClientRect();
          if (r.bottom < -80 || r.top > win.innerHeight + 80) return;
          var px = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
          var py = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
          heroSpot.tx = clamp(px * 100, -8, 108);
          heroSpot.ty = clamp(py * 100, -8, 108);
          camX((px - 0.5) * -26);
          camY((py - 0.5) * -14);
        }, { passive: true });

        /* luz suave do hero seguindo o cursor com inércia */
        tickerFn = function () {
          if (state !== "builds") return;
          var dx = heroSpot.tx - heroSpot.cx;
          var dy = heroSpot.ty - heroSpot.cy;
          if (Math.abs(dx) < 0.04 && Math.abs(dy) < 0.04) return;
          heroSpot.cx += dx * 0.075;
          heroSpot.cy += dy * 0.075;
          heroBg.style.setProperty("--rx-mx", heroSpot.cx.toFixed(2) + "%");
          heroBg.style.setProperty("--rx-my", heroSpot.cy.toFixed(2) + "%");
        };
        gsap.ticker.add(tickerFn);
      }

      /* ---- reacoes a troca de aba / modo ---- */
      var settleTimer = 0;

      /* O showTab() original rola suave ate o topo. Um ScrollTrigger.refresh()
         no meio dessa rolagem cancelaria a animacao nativa; por isso o refresh
         espera a pagina assentar no topo. */
      function refreshWhenSettled() {
        win.clearTimeout(settleTimer);
        var tries = 0;
        (function poll() {
          if (destroyed) return;
          var y = win.pageYOffset || doc.documentElement.scrollTop || 0;
          if (y <= 1 || ++tries > 16) {
            try { ST.refresh(); } catch (e) {}
            return;
          }
          settleTimer = win.setTimeout(poll, 80);
        })();
      }

      onState(function (next, prev) {
        if (destroyed) return;
        if (next === "politica" || next === "contato") {
          refreshWhenSettled();
          win.requestAnimationFrame(function () { revealHead(next); });
        } else if (next === "builds") {
          refreshWhenSettled();
          heroSpot.cx = 30; heroSpot.cy = 26; heroSpot.tx = 30; heroSpot.ty = 26;
          if (heroBg) {
            heroBg.style.setProperty("--rx-mx", "30%");
            heroBg.style.setProperty("--rx-my", "26%");
          }
          win.requestAnimationFrame(playHeroIntro);
        } else if (next === "jailbreak") {
          /* nada anima na aba jailbreak */
        }
      });

      win.addEventListener("rx:mode", function () {
        if (destroyed || !shots.length || state !== "builds") return;
        gsap.fromTo(shots, { scale: 1.055 }, { scale: 1, duration: 1.7, ease: "power2.out", overwrite: "auto" });
      });

      /* estado inicial (se ja entrou logado, ou aba inicial via hash) */
      var initial = state;
      if (initial === "builds") {
        win.requestAnimationFrame(function () { if (!destroyed) playHeroIntro(); });
      } else if (initial === "politica" || initial === "contato") {
        win.requestAnimationFrame(function () { if (!destroyed) revealHead(initial); });
      }
    });

    /* reduced-motion: nada de pin/scrub/pointer; cena estatica do CSS */
    mm.add("(prefers-reduced-motion: reduce)", function () { /* intencionalmente vazio */ });

    if (reduceQuery && reduceQuery.addEventListener) {
      reduceQuery.addEventListener("change", function () { /* CSS cobre; GSAP recria via matchMedia */ });
    }
  }

  /* ==================================================================
     6. ESTADO "ABAIXO DO HERO" — some com o controle de cenario ao rolar
     ================================================================== */
  function initHeroScrollWatch() {
    var hero = doc.querySelector(".hero");
    if (!hero) return;
    var ticking = false;
    function update() {
      ticking = false;
      if (state !== "builds") { root.classList.remove("rx-below-hero"); return; }
      var limit = hero.offsetTop + hero.offsetHeight * 0.62;
      var y = win.pageYOffset || doc.documentElement.scrollTop || 0;
      root.classList.toggle("rx-below-hero", y > limit);
    }
    win.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      win.requestAnimationFrame(update);
    }, { passive: true });
    onState(function () { win.setTimeout(update, 60); });
    win.addEventListener("resize", update, { passive: true });
  }

  /* ==================================================================
     7. BOOT
     ================================================================== */
  initStateObserver();
  initSceneToggle();
  initAtmosphere();
  initDust();
  initMotion();
  initHeroScrollWatch();

  syncState(true);
})();
