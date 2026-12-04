/* =========================================================
   Sekcja shader – proceduralny fragment shader WebGL
   - bez tekstur i bibliotek (działa z file://),
   - pętla bez cięcia: czas wchodzi do shadera tylko jako faza
     2π·t/T, a każda funkcja czasu ma całkowitą krotność fazy,
   - render tylko gdy sekcja jest na ekranie i karta widoczna,
   - devicePixelRatio ograniczony do 1.5, precyzja mediump,
   - utrata kontekstu → gradient CSS, przywrócenie → ponowny start,
   - brak WebGL / prefers-reduced-motion → sam gradient CSS.
   ========================================================= */
(function () {
  'use strict';

  var section = document.querySelector('[data-shader]');
  if (!section) return;
  var canvas = section.querySelector('canvas');
  if (!canvas) return;

  var LOOP_MS = 24000;
  var MAX_DPR = 1.5;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  var VERT = [
    'attribute vec2 aPos;',
    'void main() { gl_Position = vec4(aPos, 0.0, 1.0); }'
  ].join('\n');

  var FRAG = [
    'precision mediump float;',
    'uniform vec2 uRes;',
    'uniform float uPhase;',
    '',
    'const vec3 DARK  = vec3(0.067, 0.067, 0.067);',
    'const vec3 OCHRE = vec3(0.52, 0.41, 0.12);',
    'const vec3 GOLD  = vec3(0.95, 0.75, 0.145);',
    '',
    'void main() {',
    '  vec2 uv = gl_FragCoord.xy / uRes;',          // 0..1, y w górę
    '  float aspect = uRes.x / uRes.y;',
    '  vec2 p = vec2(uv.x * aspect, uv.y);',
    '  float s = uPhase;',
    '',
    // zawirowanie przestrzeni – miękkie, „jedwabne” fale
    '  vec2 q = p;',
    '  q += 0.20 * vec2(sin(p.y * 2.1 + s + 1.3), sin(p.x * 1.6 - s));',
    '  q += 0.07 * vec2(sin(q.y * 3.7 - 2.0 * s), sin(q.x * 2.9 + s + 2.0));',
    '',
    // pasy ukośne (na ekranie biegną w prawo w dół)
    '  float d = dot(q, vec2(0.62, 0.78));',
    '  float b1 = 0.5 + 0.5 * sin(d * 6.5 - s + 0.8 * sin(q.x * 1.2 + s));',
    '  float b2 = 0.5 + 0.5 * sin(d * 2.6 + s + 1.0);',
    '  float bands = b1 * b1 * 0.55 + b2 * 0.45;',
    '',
    // światło rośnie ku dołowi i trochę ku prawej; pasy modulują
    // szeroką ochrową poświatę, więc dół nigdy nie gaśnie całkiem
    '  float rise = 1.0 - uv.y + 0.25 * uv.x + 0.06 * sin(uv.x * 3.0 + s);',
    '  float v = smoothstep(0.32, 1.0, rise) * (0.3 + 0.8 * bands);',
    '',
    // przyciemnienie pod tekstem (kontrast białego tekstu)
    '  vec2 c = vec2((uv.x - 0.5) * aspect / 0.7, (uv.y - 0.5) / 0.3);',
    '  v *= 1.0 - 0.5 * smoothstep(1.3, 0.3, length(c));',
    '',
    '  vec3 col = mix(DARK, OCHRE, smoothstep(0.0, 0.6, v));',
    '  col = mix(col, GOLD, smoothstep(0.6, 1.05, v));',
    '',
    // dithering – bez pasm na płynnym gradiencie
    '  float n = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584))));',
    '  col += (n - 0.5) / 255.0;',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  var gl = null;
  var uRes = null;
  var uPhase = null;
  var rafId = 0;
  var lastTs = 0;
  var elapsed = 0;
  var inView = false;
  var lost = false;

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  /* Tworzy program i bufor; zwraca false, gdy coś się nie uda */
  function setup() {
    var vs = compile(gl.VERTEX_SHADER, VERT);
    var fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return false;

    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS) && !gl.isContextLost()) return false;
    gl.useProgram(prog);

    // jeden trójkąt pokrywający cały ekran
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    uRes = gl.getUniformLocation(prog, 'uRes');
    uPhase = gl.getUniformLocation(prog, 'uPhase');
    return true;
  }

  function resize() {
    if (!gl) return;
    var dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    var w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    var h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  }

  function draw() {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uPhase, (elapsed % LOOP_MS) / LOOP_MS * Math.PI * 2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function frame(ts) {
    rafId = 0;
    if (!shouldRun()) return;
    if (lastTs) elapsed += Math.min(ts - lastTs, 100); // po przerwie bez skoku
    lastTs = ts;
    resize();
    draw();
    rafId = requestAnimationFrame(frame);
  }

  function shouldRun() {
    return !!gl && !lost && inView && !document.hidden && !reduceMotion.matches;
  }

  function update() {
    if (shouldRun()) {
      if (!rafId) {
        lastTs = 0;
        rafId = requestAnimationFrame(frame);
      }
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function init() {
    if (gl || reduceMotion.matches) return;
    var opts = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: 'low-power'
    };
    try {
      gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
    } catch (e) {
      gl = null;
    }
    if (!gl) return;
    if (!setup()) {
      gl = null;
      return;
    }
    section.classList.add('is-webgl');
    update();
  }

  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault(); // pozwala przeglądarce przywrócić kontekst
    lost = true;
    section.classList.remove('is-webgl');
    update();
  });

  canvas.addEventListener('webglcontextrestored', function () {
    lost = false;
    if (!setup()) return;
    section.classList.add('is-webgl');
    update();
  });

  document.addEventListener('visibilitychange', update);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[entries.length - 1].isIntersecting;
      if (inView) init(); // WebGL startuje dopiero przy pierwszym pokazaniu sekcji
      update();
    }, { rootMargin: '100px 0px' }).observe(section);
  } else {
    inView = true;
    init();
  }

  function onMotionChange() {
    if (reduceMotion.matches) {
      section.classList.remove('is-webgl');
    } else if (gl && !lost) {
      section.classList.add('is-webgl');
    } else if (inView) {
      init();
    }
    update();
  }

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener('change', onMotionChange);
  } else if (reduceMotion.addListener) {
    reduceMotion.addListener(onMotionChange);
  }
})();
