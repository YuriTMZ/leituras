
/*! Canvas UI "Peel" e "Glass" (https://github.com/DavidHDev/canvas-ui), adaptados para usar a capa e a régua de páginas como textura
# MIT + Commons Clause License Condition v1.0

Copyright (c) 2026 David Haz

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, and distribute the Software **as part of
an application, website, or product**, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

## Commons Clause Restriction

You may use this Software, including for any commercial purpose, **so long as
you do not sell, sublicense, or redistribute the components themselves -
whether alone, in a bundle, or as a ported version.**

## No Warranty

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
"use strict";
var CanvasUI = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // ../dl/d/r/src/lib/livro.ts
  var livro_exports = {};
  __export(livro_exports, {
    createGlass: () => createGlass,
    createPeel: () => createPeel
  });

  // ../dl/d/r/src/lib/canvas-viewport.ts
  var canvasDimensionLimits = /* @__PURE__ */ new WeakMap();
  function getCanvasPixelRatio(element, context) {
    const scale = window.visualViewport?.scale || 1;
    const requested = Math.min(window.devicePixelRatio || 1, 2) * scale;
    const width = Math.max(element.clientWidth, 1);
    const height = Math.max(element.clientHeight, 1);
    let maxDimension = 8192;
    if (context) {
      let limit = canvasDimensionLimits.get(context);
      if (limit === void 0) {
        limit = Math.min(
          maxDimension,
          context.getParameter(context.MAX_TEXTURE_SIZE),
          context.getParameter(context.MAX_RENDERBUFFER_SIZE)
        );
        canvasDimensionLimits.set(context, limit);
      }
      maxDimension = limit;
    }
    return Math.min(
      requested,
      maxDimension / Math.max(width, height),
      Math.sqrt(16777216 / (width * height))
    );
  }
  function createCanvasResizeObserver(onResize) {
    const viewport = window.visualViewport;
    let frame = 0;
    let disconnected = false;
    const schedule = () => {
      if (frame || disconnected) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        onResize();
      });
    };
    const observer = new ResizeObserver(schedule);
    window.addEventListener("resize", schedule, { passive: true });
    viewport?.addEventListener("resize", schedule, { passive: true });
    return {
      observe(element, options) {
        observer.observe(element, options);
      },
      unobserve(element) {
        observer.unobserve(element);
      },
      disconnect() {
        disconnected = true;
        observer.disconnect();
        cancelAnimationFrame(frame);
        window.removeEventListener("resize", schedule);
        viewport?.removeEventListener("resize", schedule);
      }
    };
  }

  // ../dl/d/r/src/lib/html-in-canvas.ts
  function isHtmlInCanvasBlocked() {
    if (typeof navigator === "undefined") return false;
    const platform = navigator.userAgentData?.platform;
    return platform === "Android" || /Android/i.test(navigator.userAgent);
  }
  function prepareHtmlInCanvas(source, content) {
    if ("content" in source) {
      source.setAttribute("content", "drawable");
      content.setAttribute("drawable", "");
    } else {
      source.setAttribute("layoutsubtree", "");
    }
  }
  var captureBackdrops = /* @__PURE__ */ new WeakMap();
  function captureBackdrop(source) {
    const now = performance.now();
    const cached = captureBackdrops.get(source);
    if (cached && now - cached.at < 500) return cached.layers;
    const layers = [];
    for (let node = source; node; node = node.parentElement) {
      const color = getComputedStyle(node).backgroundColor;
      let alpha = 1;
      if (!color || color === "transparent") {
        alpha = 0;
      } else {
        const slash = /\/\s*([\d.]+)(%?)\s*\)$/.exec(color);
        const rgba = /^rgba\(([^)]+)\)$/.exec(color);
        if (slash) alpha = Number(slash[1]) / (slash[2] ? 100 : 1);
        else if (rgba) alpha = Number(rgba[1].split(",")[3] ?? 1);
      }
      if (!(alpha > 0)) continue;
      layers.unshift(color);
      if (alpha >= 1) break;
    }
    captureBackdrops.set(source, { at: now, layers });
    return layers;
  }
  function drawHtmlInCanvas(source, context, content, fillBackdrop = false) {
    if (fillBackdrop) {
      for (const color of captureBackdrop(source)) {
        context.fillStyle = color;
        context.fillRect(0, 0, source.width, source.height);
      }
    }
    const transform = context.drawElementImage(content, 0, 0);
    const canvas = source;
    if (transform && typeof canvas.updateElementGeometry === "function") {
      canvas.updateElementGeometry(content, { canvasTransform: transform });
    }
  }

  // ../dl/d/r/src/lib/rect-cache.ts
  function createRectCache(element) {
    let current = element.getBoundingClientRect();
    const refresh = () => {
      current = element.getBoundingClientRect();
    };
    const settle = (event) => {
      if (event.target instanceof Node && event.target.contains(element)) {
        refresh();
      }
    };
    const observer = new ResizeObserver(refresh);
    observer.observe(element);
    window.addEventListener("resize", refresh, { passive: true });
    window.addEventListener("scroll", refresh, {
      capture: true,
      passive: true
    });
    document.addEventListener("animationend", settle, true);
    document.addEventListener("transitionend", settle, true);
    return {
      get current() {
        return current;
      },
      destroy() {
        observer.disconnect();
        window.removeEventListener("resize", refresh);
        window.removeEventListener("scroll", refresh, true);
        document.removeEventListener("animationend", settle, true);
        document.removeEventListener("transitionend", settle, true);
      }
    };
  }

  // ../dl/d/r/src/lib/options.ts
  function resolveOptions(defaults, options) {
    const resolved = {};
    for (const key of Object.keys(options)) {
      const value = options[key];
      resolved[key] = value === void 0 ? defaults[key] : value;
    }
    return resolved;
  }

  // ../dl/d/r/src/lib/Peel/PeelLivro.ts
  var DEFAULTS = {
    side: "left",
    mode: "cursor",
    reveal: 250,
    zone: 200,
    curl: 300,
    bow: 75,
    shade: 0.25,
    shine: 1,
    shineDistance: 1200,
    shineColor: "auto",
    bulge: 50,
    perspective: 2e3,
    smoothing: 0.3
  };
  var SIDE_INDEX = {
    left: 0,
    right: 1,
    top: 2,
    bottom: 3
  };
  var SHEET_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aGrid;
uniform vec2 uRes;
uniform float uSide;
uniform float uPeel;
uniform float uReveal;
uniform float uCurl;
uniform float uBow;
uniform float uFocal;
uniform float uZone;
uniform float uBulge;
uniform vec2 uPointer;
out vec2 vUv;
out float vShade;
out vec2 vSide;
out float vTurn;

const float PI = 3.1415926;

void main () {
  vUv = aGrid;
  vec2 p = aGrid * uRes;
  float crossLen = (uSide < 1.5) ? uRes.y : uRes.x;
  float u; float v;
  if (uSide < 0.5) { u = p.x; v = p.y; }
  else if (uSide < 1.5) { u = uRes.x - p.x; v = p.y; }
  else if (uSide < 2.5) { u = p.y; v = p.x; }
  else { u = uRes.y - p.y; v = p.x; }

  float A = clamp(uPeel, 0.0, 1.0);
  float f = A * uReveal;
  float R = max(uCurl * A, 0.001);
  float c0 = f + R;

  float dvB = (uPointer.y - v) / max(crossLen * 0.28, 1.0);
  float prox = clamp(1.0 - uPointer.x / max(c0 + uZone, 1.0), 0.0, 1.0);
  float c = c0 + uBulge * A * prox * prox * exp(-dvB * dvB);

  float x = u;
  float z = 0.0;
  float sh = 0.0;
  vTurn = 0.0;
  if (A > 0.001 && u < c) {
    float theta = (c - u) / R;
    if (theta <= PI) {
      x = c - R * sin(theta);
      z = R * (1.0 - cos(theta));
    } else {
      x = c + (theta - PI) * R;
      z = 2.0 * R;
    }
    sh = sin(clamp(theta, 0.0, PI));
    vTurn = theta;
  }
  z += uBow * A * sin(PI * v / max(crossLen, 1.0)) * clamp(z / max(R, 1.0), 0.0, 1.5);
  z = clamp(z, -uFocal * 0.2, uFocal * 0.45);
  vShade = sh * smoothstep(0.0, 0.08, A);
  vSide = vec2(u, v);

  vec2 q;
  if (uSide < 0.5) q = vec2(x, v);
  else if (uSide < 1.5) q = vec2(uRes.x - x, v);
  else if (uSide < 2.5) q = vec2(v, x);
  else q = vec2(v, uRes.y - x);

  vec2 ndc = (q / uRes) * 2.0 - 1.0;
  ndc.y = -ndc.y;
  float w = (uFocal - z) / uFocal;
  gl_Position = vec4(ndc, -z / uFocal, w);
}`;
  var SHEET_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
in float vShade;
in vec2 vSide;
in float vTurn;
out vec4 outColor;
uniform sampler2D uContent;
uniform float uShade;
uniform float uMaxX;
uniform float uShine;
uniform vec3 uShineColor;
uniform float uCross;
uniform float uSpan;
uniform vec2 uPointer;

void main () {
  vec2 uv = clamp(vUv, vec2(0.001), vec2(uMaxX - 0.001, 0.999));
  vec4 tex = texture(uContent, uv);
  if (tex.a < 0.02) discard;
  tex.rgb /= tex.a;
  tex.rgb = mix(tex.rgb, vec3(0.93, 0.93, 0.91) * (0.82 + 0.18 * smoothstep(1.57, 3.6, vTurn)), smoothstep(1.5, 1.62, vTurn));
  float sh = 1.0 - clamp(uShade, 0.0, 1.0) * 0.7 * pow(max(vShade, 0.0), 1.3);
  float du = max(vSide.x, 0.0);
  float line = exp(-du / 2.5) + exp(-du / 18.0) * 0.25;
  float dv = (vSide.y - uPointer.y) / max(uCross * 0.45, 1.0);
  float prox = clamp(1.0 - uPointer.x / max(uSpan, 1.0), 0.0, 1.0);
  float shine = uShine * line * exp(-dv * dv) * prox * prox;
  vec3 rgb = mix(tex.rgb * sh, uShineColor, clamp(shine, 0.0, 1.0));
  outColor = vec4(rgb * tex.a, tex.a);
}`;
  var SEG = 96;
  function createPeel(elements, options = {}) {
    const config = { ...DEFAULTS, ...resolveOptions(DEFAULTS, options) };
    const { source, content, output, under } = elements;
    const gl = output.getContext("webgl2", {
      alpha: true,
      depth: true,
      stencil: false,
      antialias: true,
      premultipliedAlpha: true
    });
    if (!gl || gl.isContextLost()) return null;
    const sourceCtx = source.getContext("2d");
    const paintable = source;
    const htmlInCanvas = Boolean(
      !elements.image && !isHtmlInCanvasBlocked() && source.contains(content) && sourceCtx && typeof sourceCtx.drawElementImage === "function" && typeof paintable.requestPaint === "function"
    );
    if (htmlInCanvas) prepareHtmlInCanvas(source, content);
    let wake = () => {
    };
    let capture = () => {
    };
    if (htmlInCanvas) {
      paintable.onpaint = () => capture();
    }
    function compile(type, text) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Peel shader error:", gl.getShaderInfoLog(shader));
      }
      return shader;
    }
    function link(vertText, fragText) {
      const vert = compile(gl.VERTEX_SHADER, vertText);
      const frag = compile(gl.FRAGMENT_SHADER, fragText);
      const program = gl.createProgram();
      gl.attachShader(program, vert);
      gl.attachShader(program, frag);
      gl.linkProgram(program);
      const uniforms = {};
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(program, i);
        uniforms[info.name] = gl.getUniformLocation(program, info.name);
      }
      return { program, vert, frag, uniforms };
    }
    const sheet = link(SHEET_VERT, SHEET_FRAG);
    const gridVerts = new Float32Array((SEG + 1) * (SEG + 1) * 2);
    for (let y = 0; y <= SEG; y++) {
      for (let x = 0; x <= SEG; x++) {
        const i = (y * (SEG + 1) + x) * 2;
        gridVerts[i] = x / SEG;
        gridVerts[i + 1] = y / SEG;
      }
    }
    const gridIndices = new Uint32Array(SEG * SEG * 6);
    let offset = 0;
    for (let y = 0; y < SEG; y++) {
      for (let x = 0; x < SEG; x++) {
        const a = y * (SEG + 1) + x;
        const b = a + 1;
        const c = a + SEG + 1;
        const d = c + 1;
        gridIndices[offset++] = a;
        gridIndices[offset++] = c;
        gridIndices[offset++] = b;
        gridIndices[offset++] = b;
        gridIndices[offset++] = c;
        gridIndices[offset++] = d;
      }
    }
    const sheetVao = gl.createVertexArray();
    gl.bindVertexArray(sheetVao);
    const gridBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, gridBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, gridVerts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, gridIndices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    const contentTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, contentTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 0])
    );
    let contentMaxX = 1;
    let hasTexture = false;
    const upload = (image) => {
      gl.bindTexture(gl.TEXTURE_2D, contentTexture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      hasTexture = true;
    };
    if (elements.image) upload(elements.image);
    if (under && htmlInCanvas) under.style.visibility = "hidden";
    capture = () => {
      if (!htmlInCanvas) return;
      try {
        sourceCtx.reset();
        drawHtmlInCanvas(source, sourceCtx, content);
        gl.bindTexture(gl.TEXTURE_2D, contentTexture);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          source
        );
        sourceCtx.reset();
        hasTexture = true;
        wake();
      } catch {
      }
    };
    function syncCanvasSize() {
      const dpr = getCanvasPixelRatio(output, gl);
      const width = Math.max(1, Math.round(output.clientWidth * dpr));
      const height = Math.max(1, Math.round(output.clientHeight * dpr));
      if (output.width !== width || output.height !== height) {
        output.width = width;
        output.height = height;
      }
      contentMaxX = Math.min(
        1,
        Math.max(0.05, content.clientWidth / Math.max(output.clientWidth, 1))
      );
      if (htmlInCanvas) {
        const sourceWidth = Math.max(1, Math.round(source.clientWidth * dpr));
        const sourceHeight = Math.max(1, Math.round(source.clientHeight * dpr));
        if (source.width !== sourceWidth || source.height !== sourceHeight) {
          source.width = sourceWidth;
          source.height = sourceHeight;
        }
        paintable.requestPaint();
      }
    }
    const peel = { a: 0, target: 0 };
    const FAR = 1e4;
    const pointer = { u: FAR, v: 0, su: FAR, sv: 0 };
    let shineRgb = [1, 1, 1];
    const probe = document.createElement("canvas");
    probe.width = probe.height = 1;
    const probeCtx = probe.getContext("2d", { willReadFrequently: true });
    function syncShineColor() {
      if (config.shineColor !== "auto") {
        shineRgb = config.shineColor;
        return;
      }
      let luminance = 1;
      if (probeCtx) {
        let el = content;
        while (el) {
          const bg = getComputedStyle(el).backgroundColor;
          if (bg && bg !== "transparent") {
            probeCtx.clearRect(0, 0, 1, 1);
            probeCtx.fillStyle = bg;
            probeCtx.fillRect(0, 0, 1, 1);
            const [r, g, b, a] = probeCtx.getImageData(0, 0, 1, 1).data;
            if (a > 0) {
              luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
              break;
            }
          }
          el = el.parentElement;
        }
      }
      shineRgb = luminance > 0.5 ? [0, 0, 0] : [1, 1, 1];
    }
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    syncCanvasSize();
    syncShineColor();
    function render() {
      if (under && hasTexture && under.style.visibility === "hidden") {
        under.style.visibility = "";
      }
      const w = Math.max(output.clientWidth, 1);
      const h = Math.max(output.clientHeight, 1);
      const side = SIDE_INDEX[config.side] ?? 0;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, output.width, output.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clearDepth(1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.useProgram(sheet.program);
      gl.bindVertexArray(sheetVao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, contentTexture);
      gl.uniform1i(sheet.uniforms.uContent, 0);
      gl.uniform2f(sheet.uniforms.uRes, w, h);
      gl.uniform1f(sheet.uniforms.uSide, side);
      gl.uniform1f(sheet.uniforms.uPeel, peel.a);
      gl.uniform1f(sheet.uniforms.uReveal, Math.max(config.reveal, 0));
      gl.uniform1f(sheet.uniforms.uCurl, Math.max(config.curl, 1));
      gl.uniform1f(sheet.uniforms.uBow, config.bow);
      gl.uniform1f(sheet.uniforms.uFocal, Math.max(config.perspective, 200));
      gl.uniform1f(sheet.uniforms.uShade, config.shade);
      gl.uniform1f(sheet.uniforms.uZone, Math.max(config.zone, 1));
      gl.uniform1f(sheet.uniforms.uBulge, Math.max(config.bulge, 0));
      gl.uniform1f(sheet.uniforms.uShine, Math.max(config.shine, 0));
      gl.uniform3f(
        sheet.uniforms.uShineColor,
        shineRgb[0],
        shineRgb[1],
        shineRgb[2]
      );
      gl.uniform1f(sheet.uniforms.uCross, side < 1.5 ? h : w);
      gl.uniform1f(
        sheet.uniforms.uSpan,
        config.shineDistance > 0 ? config.shineDistance : side < 1.5 ? w : h
      );
      gl.uniform2f(sheet.uniforms.uPointer, pointer.su, pointer.sv);
      gl.uniform1f(sheet.uniforms.uMaxX, contentMaxX);
      gl.drawElements(gl.TRIANGLES, gridIndices.length, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(null);
      gl.disable(gl.DEPTH_TEST);
    }
    function syncContentEvents() {
      const A = peel.a;
      const R = Math.max(config.curl * A, 1e-3);
      const c = A * config.reveal + R + Math.max(config.bulge, 0) * A;
      const tailEnd = Math.max(c, 2 * c - Math.PI * R);
      const blocked = A > 0.02 && pointer.u < tailEnd;
      const next = blocked ? "none" : "auto";
      if (content.style.pointerEvents !== next) {
        content.style.pointerEvents = next;
      }
    }
    let raf = 0;
    let lastTime = performance.now();
    let destroyed = false;
    let running = false;
    let visible = true;
    function updateTarget() {
      if (config.mode === "manual") return;
      if (config.mode === "hover") {
        const open = peel.target > 0.5;
        const limit = open ? peel.a * config.reveal + config.zone : config.zone;
        peel.target = pointer.u < limit ? 1 : 0;
        return;
      }
      const span = Math.max(config.zone + peel.a * config.reveal, 1);
      peel.target = Math.min(1, Math.max(0, 1 - pointer.u / span));
    }
    function frame(now) {
      if (destroyed) return;
      if (!visible) {
        running = false;
        return;
      }
      const delta = Math.min((now - lastTime) / 1e3, 1 / 30);
      lastTime = now;
      const tau = Math.max(config.smoothing, 1e-4);
      const k = reducedMotion ? 1 : 1 - Math.exp(-delta / tau);
      const kp = reducedMotion ? 1 : 1 - Math.exp(-delta / (tau * 0.45));
      pointer.su += (pointer.u - pointer.su) * kp;
      pointer.sv += (pointer.v - pointer.sv) * kp;
      updateTarget();
      peel.a += (peel.target - peel.a) * k;
      syncContentEvents();
      render();
      const settle = 0.5 / Math.max(config.reveal + config.curl, 1);
      if (Math.abs(peel.target - peel.a) < settle && Math.abs(pointer.u - pointer.su) < 0.5 && Math.abs(pointer.v - pointer.sv) < 0.5) {
        peel.a = peel.target;
        pointer.su = pointer.u;
        pointer.sv = pointer.v;
        running = false;
        return;
      }
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (destroyed || running || !visible) return;
      running = true;
      lastTime = performance.now();
      raf = requestAnimationFrame(frame);
    }
    wake = start;
    start();
    function onMotionChange() {
      reducedMotion = motionQuery.matches;
      start();
    }
    motionQuery.addEventListener("change", onMotionChange);
    let themeTimer = 0;
    function onThemeShift() {
      syncShineColor();
      start();
      window.clearTimeout(themeTimer);
      themeTimer = window.setTimeout(() => {
        syncShineColor();
        start();
      }, 300);
    }
    const themeObserver = new MutationObserver(onThemeShift);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"]
    });
    const schemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
    schemeQuery.addEventListener("change", onThemeShift);
    const observer = createCanvasResizeObserver(() => {
      syncCanvasSize();
      start();
    });
    observer.observe(output);
    observer.observe(content);
    let intersecting = true;
    function syncVisibility() {
      visible = intersecting && document.visibilityState !== "hidden";
      if (visible) {
        start();
      } else if (running) {
        cancelAnimationFrame(raf);
        running = false;
      }
    }
    const intersection = new IntersectionObserver((entries) => {
      intersecting = entries[entries.length - 1]?.isIntersecting ?? true;
      syncVisibility();
    });
    document.addEventListener("visibilitychange", syncVisibility);
    intersection.observe(output);
    const listenTarget = output.parentElement ?? output;
    function sideDistance(x, y, rect) {
      if (config.side === "right") return rect.width - x;
      if (config.side === "top") return y;
      if (config.side === "bottom") return rect.height - y;
      return x;
    }
    const rectCache = createRectCache(output);
    function onPointerMove(event) {
      if (config.mode === "manual") return;
      if (!htmlInCanvas) return;
      const rect = rectCache.current;
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      pointer.u = sideDistance(x, y, rect);
      pointer.v = config.side === "top" || config.side === "bottom" ? x : y;
      updateTarget();
      start();
    }
    function onPointerLeave() {
      if (config.mode === "manual") return;
      pointer.u = FAR;
      peel.target = 0;
      start();
    }
    listenTarget.addEventListener("pointermove", onPointerMove, { passive: true });
    listenTarget.addEventListener("pointerleave", onPointerLeave, { passive: true });
    return {
      to(amount, v) {
        peel.target = Math.min(1, Math.max(0, amount));
        if (v !== void 0) pointer.v = v;
        pointer.u = output.clientWidth * 0.3;
        start();
      },
      texture(image) {
        upload(image);
        start();
      },
      setOptions(next) {
        next = resolveOptions(DEFAULTS, next);
        if (!Object.entries(next).some(
          ([key, value]) => config[key] !== value
        ))
          return;
        Object.assign(config, next);
        syncShineColor();
        start();
      },
      resize() {
        syncCanvasSize();
        start();
      },
      destroy() {
        destroyed = true;
        rectCache.destroy();
        cancelAnimationFrame(raf);
        observer.disconnect();
        intersection.disconnect();
        document.removeEventListener("visibilitychange", syncVisibility);
        themeObserver.disconnect();
        schemeQuery.removeEventListener("change", onThemeShift);
        window.clearTimeout(themeTimer);
        motionQuery.removeEventListener("change", onMotionChange);
        listenTarget.removeEventListener("pointermove", onPointerMove);
        listenTarget.removeEventListener("pointerleave", onPointerLeave);
        content.style.pointerEvents = "";
        if (under) under.style.visibility = "";
        gl.deleteTexture(contentTexture);
        window.setTimeout(() => gl.getExtension("WEBGL_lose_context")?.loseContext(), 0);
        gl.deleteProgram(sheet.program);
        gl.deleteShader(sheet.vert);
        gl.deleteShader(sheet.frag);
        gl.deleteBuffer(gridBuffer);
        gl.deleteBuffer(indexBuffer);
        gl.deleteVertexArray(sheetVao);
        if (htmlInCanvas) paintable.onpaint = null;
      }
    };
  }

  // ../dl/d/r/src/lib/Glass/GlassRegua.ts
  var DEFAULTS2 = {
    shape: "circle",
    size: 120,
    aspect: 1.7,
    corner: 32,
    ior: 1.5,
    edge: 0.7,
    bevel: 4,
    depth: 250,
    aberration: 1,
    blur: 0,
    reflection: 1,
    shine: 0.01,
    zoom: 1.5,
    targets: "[data-glass-target]",
    follow: 0.2
  };
  var VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
void main () {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;
  var FRAG = `#version 300 es
precision highp float;
out vec4 outColor;
uniform sampler2D uContent;
uniform vec2 uResolution;
uniform float uMaxX;
uniform float uHasContent;
uniform vec2 uCenter;
uniform vec2 uHalf;
uniform float uCorner;
uniform float uEdge;
uniform float uBevel;
uniform float uIor;
uniform float uDepth;
uniform float uAberration;
uniform float uBlur;
uniform float uReflect;
uniform float uShine;
uniform float uZoom;
uniform float uAlpha;

const float PI = 3.14159265358979;
const float AIR_IOR = 1.0003;
const vec3 INCIDENT = vec3(0.0, 0.0, 1.0);

float pow2 (float x) { return x * x; }
float pow5 (float x) { float x2 = x * x; return x2 * x2 * x; }
float linearStep (float e0, float e1, float x) {
  return clamp((x - e0) / (e1 - e0), 0.0, 1.0);
}

float sdf (vec2 p) {
  vec2 q = abs(p) - (uHalf - vec2(uCorner));
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uCorner;
}

float ign (vec2 v) {
  return fract(52.9829189 * fract(0.06711056 * v.x + 0.00583715 * v.y));
}

vec3 page (vec2 px, float lod) {
  vec2 uv = px / uResolution;
  uv.x = clamp(uv.x, 0.0005, uMaxX - 0.0005);
  uv.y = clamp(uv.y, 0.0005, 0.9995);
  return pow(textureLod(uContent, vec2(uv.x, 1.0 - uv.y), lod).rgb, vec3(2.2));
}

float iorForWavelength (float wavelength) {
  float ab = uAberration * 0.1;
  return mix(uIor + ab, uIor - ab,
    1.0 - pow(1.0 - linearStep(450.0, 650.0, wavelength), 4.0));
}

vec3 pageAA (vec2 px, float minLod) {
  float footprint = max(length(fwidth(px)), 1.0);
  return page(px, max(minLod, log2(footprint)));
}

vec3 sampleRefraction (vec2 basePx, float rim, vec3 normal, float glassIor) {
  vec3 rv = refract(INCIDENT, normal, AIR_IOR / glassIor);
  rv /= abs(rv.z) / uDepth;

  return pageAA(basePx + rv.xy, uBlur * (1.0 + rim));
}

float fresnelSchlick (float cosTheta, float f0) {
  return f0 + (1.0 - f0) * pow5(1.0 - cosTheta);
}

float smithSchlickDenom (float cosTheta, float k) {
  return cosTheta * (1.0 - k) + k;
}

float ggx (float roughness, float NDotL, float NDotV, float NDotH) {
  if (NDotL <= 0.0) return 0.0;
  float a2 = pow2(roughness);
  float d = a2 / (PI * pow2(pow2(NDotH) * (a2 - 1.0) + 1.0));
  float k = roughness * 0.5;
  float v = 1.0 / (smithSchlickDenom(NDotL, k)
    * smithSchlickDenom(clamp(NDotV, 0.0, 1.0), k));
  return NDotL * d * v;
}

void main () {
  vec2 fragPx = gl_FragCoord.xy;
  vec2 p = fragPx - uCenter;
  float sd = sdf(p);

  float aa = 1.5;
  float mask = 1.0 - smoothstep(-aa, 0.0, sd);
  float alpha = mask * uAlpha
    * (1.0 - step(uMaxX, fragPx.x / uResolution.x));

  float minHalf = min(uHalf.x, uHalf.y);
  float edgeW = max(minHalf * (1.0 - clamp(uEdge, 0.0, 0.98)), 1.0);
  float rim = pow(linearStep(-edgeW, 0.0, sd), uBevel);

  float scatter = min(uBlur, 1.0) * 0.02;
  float randAngle = ign(fragPx) * PI * 2.0;
  vec3 flatNormal = normalize(
    vec3(sin(randAngle) * scatter, cos(randAngle) * scatter, -1.0));
  float e = 1.0;
  vec2 grad = vec2(
    sdf(p + vec2(e, 0.0)) - sdf(p - vec2(e, 0.0)),
    sdf(p + vec2(0.0, e)) - sdf(p - vec2(0.0, e)));
  vec3 rimNormal = vec3(normalize(grad + vec2(1e-5)), 0.0);
  vec3 normal = normalize(mix(flatNormal, rimNormal, rim));

  if (uHasContent < 0.5) {
    float ldot = dot(rimNormal.xy, normalize(vec2(-0.6, 0.8)));
    float band = pow(rim, 1.8);
    float arcs = pow(abs(ldot), 3.0) * (ldot > 0.0 ? 0.5 : 0.28);
    float shine = band * (0.04 + arcs) * max(uShine, 0.5);
    float a = alpha * clamp(0.06 + 0.12 * rim, 0.0, 1.0);
    outColor = vec4(vec3(shine * 1.6) * alpha, a);
    return;
  }

  vec2 basePx = uCenter + p / uZoom;

  vec3 refracted;
  if (uAberration > 0.001) {
    refracted = sampleRefraction(basePx, rim, normal, iorForWavelength(611.4))
      * vec3(1.0, 0.0, 0.0);
    refracted += sampleRefraction(basePx, rim, normal, iorForWavelength(570.5))
      * vec3(1.0, 1.0, 0.0);
    refracted += sampleRefraction(basePx, rim, normal, iorForWavelength(549.1))
      * vec3(0.0, 1.0, 0.0);
    refracted += sampleRefraction(basePx, rim, normal, iorForWavelength(491.4))
      * vec3(0.0, 1.0, 1.0);
    refracted += sampleRefraction(basePx, rim, normal, iorForWavelength(464.2))
      * vec3(0.0, 0.0, 1.0);
    refracted += sampleRefraction(basePx, rim, normal, iorForWavelength(374.0))
      * vec3(1.0, 0.0, 1.0);
    refracted /= 3.0;
  } else {
    refracted = sampleRefraction(basePx, rim, normal, uIor);
  }

  vec3 glass = refracted;
  if (uReflect > 0.001) {
    const vec3 V = vec3(0.0, 0.0, -1.0);
    float NDotV = clamp(dot(V, normal), 0.0, 1.0);
    float f0 = pow2((uIor - AIR_IOR) / (uIor + AIR_IOR));
    float fresnelV = fresnelSchlick(NDotV, f0) * uReflect;

    vec3 reflectVector = reflect(INCIDENT, normal);
    vec3 L = reflectVector;
    vec3 H = normalize(L + V);
    reflectVector /= abs(reflectVector.z) / uDepth;
    vec3 reflected = page(basePx + reflectVector.xy, 2.5 + uBlur);
    reflected *= ggx(0.5, dot(normal, L), NDotV, dot(normal, H));
    glass = mix(refracted, reflected, clamp(fresnelV, 0.0, 1.0));
  }

  if (uShine > 0.001) {
    float ldot = dot(rimNormal.xy, normalize(vec2(-0.6, 0.8)));
    float band = pow(rim, 1.8);
    float arcs = pow(abs(ldot), 3.0) * (ldot > 0.0 ? 0.5 : 0.28);
    glass += band * (0.04 + arcs) * uShine;
  }

  outColor = vec4(pow(glass, vec3(1.0 / 2.2)) * alpha, alpha);
}`;
  function createGlass(elements, options = {}) {
    const config = { ...DEFAULTS2, ...resolveOptions(DEFAULTS2, options) };
    const { source, content, output } = elements;
    const gl = output.getContext("webgl2", {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
      premultipliedAlpha: true
    });
    if (!gl || gl.isContextLost()) return null;
    const sourceCtx = source.getContext("2d");
    const paintable = source;
    const htmlInCanvas = Boolean(
      !elements.image && !isHtmlInCanvasBlocked() && source.contains(content) && sourceCtx && typeof sourceCtx.drawElementImage === "function" && typeof paintable.requestPaint === "function"
    );
    if (htmlInCanvas) prepareHtmlInCanvas(source, content);
    let contentDirty = false;
    let wake = () => {
    };
    if (htmlInCanvas) {
      paintable.onpaint = () => {
        try {
          sourceCtx.reset();
          drawHtmlInCanvas(source, sourceCtx, content, true);
          contentDirty = true;
          wake();
        } catch {
        }
      };
    }
    function compile(type, text) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Glass shader error:", gl.getShaderInfoLog(shader));
      }
      return shader;
    }
    const vertexShader = compile(gl.VERTEX_SHADER, VERT);
    const fragmentShader = compile(gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    const uniforms = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(program, i);
      uniforms[info.name] = gl.getUniformLocation(program, info.name);
    }
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const contentTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, contentTexture);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 0])
    );
    gl.generateMipmap(gl.TEXTURE_2D);
    let contentMaxX = 1;
    function syncCanvasSize() {
      const dpr = getCanvasPixelRatio(output, gl);
      const width = Math.max(1, Math.round(output.clientWidth * dpr));
      const height = Math.max(1, Math.round(output.clientHeight * dpr));
      if (output.width !== width || output.height !== height) {
        output.width = width;
        output.height = height;
      }
      contentMaxX = Math.min(
        1,
        Math.max(0.05, content.clientWidth / Math.max(output.clientWidth, 1))
      );
      if (htmlInCanvas) {
        const sourceWidth = Math.max(1, Math.round(source.clientWidth * dpr));
        const sourceHeight = Math.max(1, Math.round(source.clientHeight * dpr));
        if (source.width !== sourceWidth || source.height !== sourceHeight) {
          source.width = sourceWidth;
          source.height = sourceHeight;
        }
        paintable.requestPaint();
      }
    }
    syncCanvasSize();
    function uploadContent() {
      if (!htmlInCanvas && !elements.image || !contentDirty) return;
      contentDirty = false;
      gl.bindTexture(gl.TEXTURE_2D, contentTexture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        elements.image ?? source
      );
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    let posX = output.clientWidth / 2;
    let posY = output.clientHeight / 2;
    let presence = 0;
    let presenceTarget = 0;
    let targetX = posX;
    let targetY = posY;
    let zoom = 1;
    let zoomTarget = 1;
    let hasPointer = false;
    function halfExtents() {
      const size = Math.max(config.size, 8);
      if (config.shape === "rectangle") {
        return [size * Math.min(Math.max(config.aspect, 1), 4), size];
      }
      return [size, size];
    }
    function render() {
      uploadContent();
      const dpr = output.width / Math.max(output.clientWidth, 1);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, output.width, output.height);
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (presence <= 4e-3) return;
      const [baseHalfW, baseHalfH] = halfExtents();
      const halfW = baseHalfW * presence;
      const halfH = baseHalfH * presence;
      const alpha = Math.min(presence * 5, 1);
      const cx = posX * dpr;
      const cy = output.height - posY * dpr;
      const margin = 4 * dpr;
      const sx = Math.max(0, Math.floor(cx - halfW * dpr - margin));
      const sy = Math.max(0, Math.floor(cy - halfH * dpr - margin));
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(
        sx,
        sy,
        Math.min(output.width - sx, Math.ceil(halfW * dpr * 2 + margin * 2)),
        Math.min(output.height - sy, Math.ceil(halfH * dpr * 2 + margin * 2))
      );
      gl.useProgram(program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, contentTexture);
      gl.uniform1i(uniforms.uContent, 0);
      gl.uniform2f(uniforms.uResolution, output.width, output.height);
      gl.uniform1f(uniforms.uMaxX, contentMaxX);
      gl.uniform1f(uniforms.uHasContent, htmlInCanvas || elements.image ? 1 : 0);
      gl.uniform2f(uniforms.uCenter, cx, cy);
      gl.uniform2f(uniforms.uHalf, halfW * dpr, halfH * dpr);
      const corner = config.shape === "circle" ? Math.min(halfW, halfH) : Math.min(Math.max(config.corner, 0), Math.min(halfW, halfH));
      gl.uniform1f(uniforms.uCorner, corner * dpr);
      gl.uniform1f(uniforms.uEdge, Math.min(Math.max(config.edge, 0), 0.98));
      gl.uniform1f(uniforms.uBevel, Math.max(config.bevel, 0.5));
      gl.uniform1f(uniforms.uIor, Math.min(Math.max(config.ior, 1.01), 2.5));
      gl.uniform1f(uniforms.uDepth, Math.max(config.depth, 0) * dpr);
      gl.uniform1f(uniforms.uAberration, Math.max(config.aberration, 0));
      gl.uniform1f(uniforms.uBlur, Math.max(config.blur, 0));
      gl.uniform1f(uniforms.uReflect, Math.max(config.reflection, 0));
      gl.uniform1f(uniforms.uShine, Math.max(config.shine, 0));
      gl.uniform1f(uniforms.uZoom, Math.max(zoom, 1));
      gl.uniform1f(uniforms.uAlpha, alpha);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.SCISSOR_TEST);
    }
    let raf = 0;
    let lastTime = performance.now();
    let destroyed = false;
    let running = false;
    let visible = true;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    function frame(now) {
      if (destroyed) return;
      if (!visible) {
        running = false;
        return;
      }
      const delta = Math.min((now - lastTime) / 1e3, 1 / 30);
      lastTime = now;
      const follow = Math.min(Math.max(config.follow, 0.02), 1);
      const kPos = reducedMotion || follow >= 1 ? 1 : 1 - Math.exp(-delta * (4 + follow * 26));
      const kZoom = reducedMotion ? 1 : 1 - Math.exp(-delta * 7);
      const kScale = reducedMotion ? 1 : 1 - Math.exp(-delta * 11);
      posX += (targetX - posX) * kPos;
      posY += (targetY - posY) * kPos;
      zoom += (zoomTarget - zoom) * kZoom;
      presence += (presenceTarget - presence) * kScale;
      render();
      const settled = Math.abs(targetX - posX) < 0.1 && Math.abs(targetY - posY) < 0.1 && Math.abs(zoomTarget - zoom) < 2e-3 && Math.abs(presenceTarget - presence) < 2e-3;
      if (settled && !contentDirty) {
        posX = targetX;
        posY = targetY;
        zoom = zoomTarget;
        presence = presenceTarget;
        running = false;
        return;
      }
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (destroyed || running || !visible) return;
      running = true;
      lastTime = performance.now();
      raf = requestAnimationFrame(frame);
    }
    wake = start;
    start();
    const rectCache = createRectCache(output);
    function onPointerMove(event) {
      if (elements.image) return;
      const rect = rectCache.current;
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;
      if (!hasPointer) {
        posX = targetX;
        posY = targetY;
        hasPointer = true;
      }
      presenceTarget = 1;
      const target = event.target;
      zoomTarget = config.zoom > 1 && target?.closest?.(config.targets) ? Math.min(Math.max(config.zoom, 1), 4) : 1;
      start();
    }
    function onPointerLeave() {
      if (elements.image) return;
      presenceTarget = 0;
      zoomTarget = 1;
      hasPointer = false;
      start();
    }
    content.addEventListener("pointermove", onPointerMove, { passive: true });
    content.addEventListener("pointerleave", onPointerLeave, { passive: true });
    function onScroll() {
      start();
    }
    content.addEventListener("scroll", onScroll, { passive: true });
    function onMotionChange() {
      reducedMotion = motionQuery.matches;
      start();
    }
    motionQuery.addEventListener("change", onMotionChange);
    const observer = createCanvasResizeObserver(() => {
      syncCanvasSize();
      start();
    });
    observer.observe(output);
    observer.observe(content);
    let intersecting = true;
    function syncVisibility() {
      visible = intersecting && document.visibilityState !== "hidden";
      if (visible) {
        start();
      } else if (running) {
        cancelAnimationFrame(raf);
        running = false;
      }
    }
    const intersection = new IntersectionObserver((entries) => {
      intersecting = entries[entries.length - 1]?.isIntersecting ?? true;
      syncVisibility();
    });
    document.addEventListener("visibilitychange", syncVisibility);
    intersection.observe(output);
    return {
      to(x, y, z, snap) {
        targetX = x;
        targetY = y;
        zoomTarget = z;
        if (snap) {
          posX = x;
          posY = y;
        }
        presenceTarget = 1;
        start();
      },
      texture() {
        contentDirty = true;
        start();
      },
      setOptions(next) {
        next = resolveOptions(DEFAULTS2, next);
        if (!Object.entries(next).some(
          ([key, value]) => config[key] !== value
        ))
          return;
        Object.assign(config, next);
        start();
      },
      resize() {
        syncCanvasSize();
        start();
      },
      destroy() {
        destroyed = true;
        rectCache.destroy();
        cancelAnimationFrame(raf);
        content.removeEventListener("pointermove", onPointerMove);
        content.removeEventListener("pointerleave", onPointerLeave);
        content.removeEventListener("scroll", onScroll);
        observer.disconnect();
        intersection.disconnect();
        document.removeEventListener("visibilitychange", syncVisibility);
        motionQuery.removeEventListener("change", onMotionChange);
        gl.deleteTexture(contentTexture);
        gl.deleteProgram(program);
        gl.deleteShader(vertexShader);
        gl.deleteShader(fragmentShader);
        gl.deleteBuffer(quad);
        if (htmlInCanvas) paintable.onpaint = null;
      }
    };
  }
  return __toCommonJS(livro_exports);
})();
window.CanvasUI = CanvasUI;
