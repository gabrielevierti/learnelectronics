/* learnelectronics: a small WebGL2 renderer for the 3D demos. No dependencies.
   Y is up, the ground is the plane y = 0, angles are in radians, colours are "#rrggbb".
   A node's rot is [pitch about X, yaw about Y, roll about Z], applied as yaw · pitch · roll. */
(function () {
  "use strict";

  var VS = [
    "#version 300 es",
    "layout(location=0) in vec3 aPos;",
    "layout(location=1) in vec3 aNormal;",
    "uniform mat4 uModel, uViewProj, uLightVP;",
    "uniform mat3 uNormalMat;",
    "uniform float uNormalBias;",
    "out vec3 vPos, vNormal;",
    "out vec4 vShadow;",
    "void main() {",
    "  vec4 w = uModel * vec4(aPos, 1.0);",
    "  vPos = w.xyz;",
    "  vNormal = normalize(uNormalMat * aNormal);",
    "  vShadow = uLightVP * vec4(w.xyz + vNormal * uNormalBias, 1.0);",
    "  gl_Position = uViewProj * w;",
    "}"].join("\n");

  var FS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp sampler2DShadow;",
    "in vec3 vPos, vNormal;",
    "in vec4 vShadow;",
    "uniform vec3 uColor, uEmissive, uCam, uLight, uFog, uFocus;",
    "uniform vec4 uMat;",                         // specular strength, shininess, alpha, mode
    "uniform vec4 uStage;",                       // fog start, fog end, radius of the pool of light, grid cell
    "uniform sampler2DShadow uShadowMap;",
    "uniform float uTexel;",
    "out vec4 o;",
    "float shadow() {",
    "  vec3 p = vShadow.xyz / vShadow.w * 0.5 + 0.5;",
    "  if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0 || p.z > 1.0) return 1.0;",
    "  float s = 0.0;",
    "  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++)",
    "    s += texture(uShadowMap, vec3(p.xy + vec2(x, y) * uTexel * 1.4, p.z - 0.0012));",
    "  return s / 9.0;",
    "}",
    "vec3 aces(vec3 c) { return clamp(c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0); }",
    "void main() {",
    "  int mode = int(uMat.w + 0.5);",
    "  vec3 V = normalize(uCam - vPos);",
    "  vec3 N = normalize(vNormal);",
    "  if (!gl_FrontFacing) N = -N;",
    "  if (mode == 1) { o = vec4(uColor, uMat.z); return; }",                       // flat colour
    "  if (mode == 3) { float a = pow(max(dot(N, V), 0.0), 2.6); o = vec4(uEmissive * a, 1.0); return; }",   // halo, drawn additively
    "  vec3 albedo = uColor;",
    "  float pool = 1.0;",
    "  if (mode == 2) {",                                                           // the ground: a grid under a pool of light
    "    vec2 p = vPos.xz / uStage.w;",
    "    vec2 g1 = abs(fract(p - 0.5) - 0.5) / fwidth(p);",
    "    vec2 q = p / 5.0;",
    "    vec2 g5 = abs(fract(q - 0.5) - 0.5) / fwidth(q);",
    "    float fade = 1.0 - smoothstep(uStage.x * 0.5, uStage.y * 0.9, length(uCam - vPos));",
    "    albedo += (0.030 * (1.0 - min(min(g1.x, g1.y), 1.0)) + 0.055 * (1.0 - min(min(g5.x, g5.y), 1.0))) * fade;",
    "    pool = mix(0.30, 1.0, 1.0 - smoothstep(uStage.z * 0.35, uStage.z, length(vPos.xz - uFocus.xz)));",
    "  }",
    "  float nl = max(dot(N, uLight), 0.0);",
    "  float sh = shadow();",
    "  vec3 hemi = mix(vec3(0.10, 0.11, 0.14), vec3(0.50, 0.56, 0.66), N.y * 0.5 + 0.5);",
    "  vec3 key = vec3(1.0, 0.95, 0.88) * 1.45 * nl * sh;",
    "  vec3 fill = vec3(0.40, 0.50, 0.70) * 0.30 * max(dot(N, normalize(vec3(-uLight.x, 0.35, -uLight.z))), 0.0);",
    "  vec3 H = normalize(uLight + V);",
    "  float spec = pow(max(dot(N, H), 0.0), uMat.y) * uMat.x * sh * step(0.0, dot(N, uLight));",
    "  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.22 * (0.4 + 0.6 * max(N.y, 0.0));",
    "  vec3 c = albedo * (hemi + key + fill) * pool + spec * vec3(1.0, 0.97, 0.92) + rim * vec3(0.55, 0.68, 0.90) * pool + uEmissive;",
    "  c = pow(aces(c), vec3(1.0 / 2.2));",
    "  c = mix(c, uFog, smoothstep(uStage.x, uStage.y, length(uCam - vPos)));",
    "  o = vec4(c, uMat.z);",
    "}"].join("\n");

  var DEPTH_VS = "#version 300 es\nlayout(location=0) in vec3 aPos;\nuniform mat4 uModel, uLightVP;\nvoid main() { gl_Position = uLightVP * uModel * vec4(aPos, 1.0); }";
  var DEPTH_FS = "#version 300 es\nprecision mediump float;\nvoid main() {}";

  // ---------------------------------------------------------------- matrices, column-major
  function mat() { var m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; }
  function mul(a, b, o) {                         // o = a · b; o must not be a or b
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  }
  function perspective(fovy, aspect, n, f) {
    var m = new Float32Array(16), t = 1 / Math.tan(fovy / 2);
    m[0] = t / aspect; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f);
    return m;
  }
  function ortho(r, n, f) {                       // a square box of half-size r
    var m = mat();
    m[0] = 1 / r; m[5] = 1 / r; m[10] = -2 / (f - n); m[14] = -(f + n) / (f - n);
    return m;
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function lookAt(eye, target, up) {
    var z = norm([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]]), x = norm(cross(up, z)), y = cross(z, x), m = mat();
    m[0] = x[0]; m[1] = y[0]; m[2] = z[0]; m[4] = x[1]; m[5] = y[1]; m[6] = z[1]; m[8] = x[2]; m[9] = y[2]; m[10] = z[2];
    m[12] = -dot(x, eye); m[13] = -dot(y, eye); m[14] = -dot(z, eye);
    return m;
  }
  function compose(m, p, r, s) {                  // translation · yaw · pitch · roll · scale
    var cx = Math.cos(r[0]), sx = Math.sin(r[0]), cy = Math.cos(r[1]), sy = Math.sin(r[1]), cz = Math.cos(r[2]), sz = Math.sin(r[2]);
    m[0] = (cy * cz + sy * sx * sz) * s[0]; m[1] = cx * sz * s[0]; m[2] = (-sy * cz + cy * sx * sz) * s[0]; m[3] = 0;
    m[4] = (-cy * sz + sy * sx * cz) * s[1]; m[5] = cx * cz * s[1]; m[6] = (sy * sz + cy * sx * cz) * s[1]; m[7] = 0;
    m[8] = sy * cx * s[2]; m[9] = -sx * s[2]; m[10] = cy * cx * s[2]; m[11] = 0;
    m[12] = p[0]; m[13] = p[1]; m[14] = p[2]; m[15] = 1;
    return m;
  }
  function normalMatrix(m, n) {                   // inverse transpose of the upper 3×3
    var a = m[0], b = m[4], c = m[8], d = m[1], e = m[5], f = m[9], g = m[2], h = m[6], i = m[10];
    var A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C || 1;
    n[0] = A / det; n[3] = B / det; n[6] = C / det;
    n[1] = -(b * i - c * h) / det; n[4] = (a * i - c * g) / det; n[7] = -(a * h - b * g) / det;
    n[2] = (b * f - c * e) / det; n[5] = -(a * f - c * d) / det; n[8] = (a * e - b * d) / det;
    return n;
  }
  function rgb(hex) { var v = parseInt(hex.slice(1), 16); return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; }
  function linear(c) { return [Math.pow(c[0], 2.2), Math.pow(c[1], 2.2), Math.pow(c[2], 2.2)]; }

  // ---------------------------------------------------------------- geometry: flat arrays of position + normal
  function rbox(w, h, d, r, k) {                  // a box with rounded edges
    var half = [w / 2, h / 2, d / 2], v = [], idx = [];
    r = Math.min(r || 0, half[0], half[1], half[2]); k = r > 0 ? k || 3 : 0;
    function coords(hh) {
      var a = [], i;
      for (i = k; i >= 1; i--) a.push(-hh + r - r * Math.tan(Math.PI / 4 * i / k));
      a.push(-hh + r, hh - r);
      for (i = 1; i <= k; i++) a.push(hh - r + r * Math.tan(Math.PI / 4 * i / k));
      return r > 0 ? a : [-hh, hh];
    }
    for (var n = 0; n < 3; n++) for (var s = -1; s <= 1; s += 2) {
      var u = (n + 1) % 3, t = (n + 2) % 3, cu = coords(half[u]), ct = coords(half[t]), base = v.length / 6;
      for (var j = 0; j < ct.length; j++) for (var i = 0; i < cu.length; i++) {
        var p = [0, 0, 0], q = [0, 0, 0], nn = [0, 0, 0];
        p[n] = s * half[n]; p[u] = cu[i]; p[t] = ct[j];
        for (var c = 0; c < 3; c++) { q[c] = Math.max(-(half[c] - r), Math.min(half[c] - r, p[c])); nn[c] = p[c] - q[c]; }
        if (r > 0) nn = norm(nn); else { nn = [0, 0, 0]; nn[n] = s; }
        v.push(q[0] + nn[0] * r, q[1] + nn[1] * r, q[2] + nn[2] * r, nn[0], nn[1], nn[2]);
      }
      for (j = 0; j < ct.length - 1; j++) for (i = 0; i < cu.length - 1; i++) {
        var a0 = base + j * cu.length + i, a1 = a0 + 1, b0 = a0 + cu.length, b1 = b0 + 1;
        if (s > 0) idx.push(a0, a1, b1, a0, b1, b0); else idx.push(a0, b1, a1, a0, b0, b1);
      }
    }
    return { v: v, i: idx };
  }
  function lathe(profile, seg, smooth) {          // profile: [radius, y] pairs, travelled with the outside on the right
    var v = [], idx = [], rings = [], n, i, s;
    function ring(p, nr, ny) {
      var base = v.length / 6;
      for (s = 0; s <= seg; s++) { var a = 2 * Math.PI * s / seg, c = Math.cos(a), sn = Math.sin(a); v.push(p[0] * c, p[1], p[0] * sn, nr * c, ny, nr * sn); }
      return base;
    }
    function band(a, b) { for (s = 0; s < seg; s++) idx.push(a + s, b + s, b + s + 1, a + s, b + s + 1, a + s + 1); }
    var normals = [];
    for (i = 0; i < profile.length - 1; i++) {
      var dr = profile[i + 1][0] - profile[i][0], dy = profile[i + 1][1] - profile[i][1], l = Math.hypot(dr, dy) || 1;
      normals.push([dy / l, -dr / l]);
    }
    if (smooth) {
      for (i = 0; i < profile.length; i++) {
        var a0 = normals[Math.max(0, i - 1)], a1 = normals[Math.min(normals.length - 1, i)], nr = a0[0] + a1[0], ny = a0[1] + a1[1];
        l = Math.hypot(nr, ny) || 1;
        rings.push(ring(profile[i], nr / l, ny / l));
      }
      for (i = 0; i < rings.length - 1; i++) band(rings[i], rings[i + 1]);
    } else {
      for (i = 0; i < normals.length; i++) { n = normals[i]; band(ring(profile[i], n[0], n[1]), ring(profile[i + 1], n[0], n[1])); }
    }
    return { v: v, i: idx };
  }
  function cylinder(r, h, seg, bevel) {           // along Y, centred
    var b = Math.min(bevel || 0, r, h / 2), y = h / 2;
    return lathe(b > 0 ? [[0, -y], [r - b, -y], [r, -y + b], [r, y - b], [r - b, y], [0, y]] : [[0, -y], [r, -y], [r, y], [0, y]], seg || 28);
  }
  function sphere(r, seg) {
    var p = [], n = Math.max(6, (seg || 24) >> 1);
    for (var i = 0; i <= n; i++) { var a = -Math.PI / 2 + Math.PI * i / n; p.push([r * Math.cos(a), r * Math.sin(a)]); }
    return lathe(p, seg || 24, true);
  }
  function cone(r, h, seg) { return lathe([[0, 0], [r, 0], [0, h]], seg || 20); }
  function strip(points, width, y, closed) {      // a flat band along [x, z] points, facing up
    var v = [], idx = [], n = points.length, hw = width / 2;
    for (var i = 0; i < n; i++) {
      var a = points[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = points[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      var dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * hw, nz = dx / l * hw;
      v.push(points[i][0] + nx, y, points[i][1] + nz, 0, 1, 0, points[i][0] - nx, y, points[i][1] - nz, 0, 1, 0);
    }
    for (i = 0; i < (closed ? n : n - 1); i++) { var p = i * 2, q = ((i + 1) % n) * 2; idx.push(p, q, p + 1, p + 1, q, q + 1); }
    return { v: v, i: idx };
  }

  // ---------------------------------------------------------------- the scene
  window.LE_scene = function (canvas, opt) {
    opt = opt || {};
    var gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
    if (!gl) return null;
    var main, depth;
    try { main = link(VS, FS); depth = link(DEPTH_VS, DEPTH_FS); } catch (e) { if (window.console) console.error(e); return null; }

    function shader(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    function link(vs, fs) {
      var p = gl.createProgram(), u = {};
      gl.attachShader(p, shader(gl.VERTEX_SHADER, vs)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      for (var i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { var name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
      return { p: p, u: u };
    }
    function upload(data, dynamic) {              // { v: [x, y, z, nx, ny, nz, ...], i: [...] } to a drawable
      var vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = null;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, data.v instanceof Float32Array ? data.v : new Float32Array(data.v), dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      if (data.i) { ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(data.i), gl.STATIC_DRAW); }
      gl.bindVertexArray(null);
      return { vao: vao, vb: vb, ib: ib, count: data.i ? data.i.length : 0, indexed: !!data.i, prim: gl.TRIANGLES };
    }

    var res = opt.shadowRes || 2048, range = opt.shadowSize || 8;
    var shadowTex = gl.createTexture(), fbo = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, shadowTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, res, res, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    var bg = rgb(opt.background || "#0e1318"), nodes = [], roots = [], cache = {}, tmp = mat(), local = mat();
    var S = {
      gl: gl, canvas: canvas,
      camera: { target: [0, 1, 0], dist: 10, az: 0.6, el: 0.35, fov: 0.6 },
      light: norm(opt.light || [-0.42, 0.78, 0.5]),
      fog: opt.fog || [16, 42], pool: opt.pool || 14, cell: opt.cell || 1,
      viewProj: mat(), touched: false
    };

    function Node(o) {
      this.pos = o.pos || [0, 0, 0]; this.rot = o.rot || [0, 0, 0];
      this.scale = typeof o.scale === "number" ? [o.scale, o.scale, o.scale] : o.scale || [1, 1, 1];
      this.geo = o.geo || null; this.parent = o.parent || null; this.children = []; this.visible = true; this.matrix = null;
      this.mode = { flat: 1, ground: 2, halo: 3 }[o.mode] || 0;
      this.alpha = o.alpha == null ? 1 : o.alpha; this.spec = o.spec == null ? 0.22 : o.spec; this.shine = o.shine || 36;
      this.cast = o.shadow !== false && this.mode === 0 && this.alpha === 1; this.double = !!o.double;
      this.world = mat(); this.normal = new Float32Array(9); this.emissive = [0, 0, 0];
      this.tint(o.color || "#8a97a6");
      if (o.glow) this.glow(o.glow, o.glowPower == null ? 1 : o.glowPower);
    }
    Node.prototype.tint = function (hex) { this.color = this.mode === 1 ? rgb(hex) : linear(rgb(hex)); return this; };
    Node.prototype.glow = function (hex, k) { var c = linear(rgb(hex)); this.emissive = [c[0] * k, c[1] * k, c[2] * k]; return this; };
    Node.prototype.add = function (o) { o.parent = this; return S.add(o); };

    S.add = function (o) {                        // a mesh, or a group when there is no geo
      var n = new Node(o);
      if (n.parent) n.parent.children.push(n); else roots.push(n);
      nodes.push(n);
      return n;
    };
    function shape(key, make) { return cache[key] || (cache[key] = upload(make())); }
    S.box = function (w, h, d, r) { return shape(["b", w, h, d, r].join(), function () { return rbox(w, h, d, r == null ? Math.min(w, h, d) * 0.12 : r); }); };
    S.cyl = function (r, h, seg, bevel) { return shape(["c", r, h, seg, bevel].join(), function () { return cylinder(r, h, seg, bevel == null ? Math.min(r, h) * 0.12 : bevel); }); };
    S.sphere = function (r, seg) { return shape(["s", r, seg].join(), function () { return sphere(r, seg); }); };
    S.cone = function (r, h, seg) { return shape(["k", r, h, seg].join(), function () { return cone(r, h, seg); }); };
    S.lathe = function (profile, seg, smooth) { return upload(lathe(profile, seg || 28, smooth)); };
    S.strip = function (points, width, y, closed) { return upload(strip(points, width, y, closed)); };
    S.mesh = function (v, i) { return upload({ v: v, i: i }); };
    S.rod = function (r, seg) { return shape(["r", r, seg].join(), function () { return lathe([[0, 0], [r, 0], [r, 1], [0, 1]], seg || 12); }); };   // from y = 0 to y = 1, for S.between

    // a band laid on the ground behind something that moves
    S.trail = function (max, width, color, alpha, y) {
      y = y == null ? 0.012 : y;
      var data = new Float32Array(max * 12), geo = upload({ v: data }, true), n = 0, last = null, dirty = false;
      geo.prim = gl.TRIANGLE_STRIP;
      var node = S.add({ geo: geo, mode: "flat", color: color, alpha: alpha == null ? 0.8 : alpha, double: true, shadow: false });
      return {
        node: node,
        push: function (x, z) {
          if (last && Math.hypot(x - last[0], z - last[1]) < width * 0.6) return;
          if (last) {
            if (n === max) { data.copyWithin(0, 12); n--; }
            var dx = x - last[0], dz = z - last[1], l = Math.hypot(dx, dz), nx = -dz / l * width / 2, nz = dx / l * width / 2;
            data.set([x + nx, y, z + nz, 0, 1, 0, x - nx, y, z - nz, 0, 1, 0], n * 12);
            n++; dirty = true;
          }
          last = [x, z];
        },
        clear: function () { n = 0; last = null; geo.count = 0; },
        sync: function () {
          if (dirty) { gl.bindBuffer(gl.ARRAY_BUFFER, geo.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * 12)); dirty = false; }
          geo.count = n * 2;
        }
      };
    };
    var trails = [], makeTrail = S.trail;
    S.trail = function (max, width, color, alpha, y) { var t = makeTrail(max, width, color, alpha, y); trails.push(t); return t; };

    // stretch a node whose geometry runs from y = 0 to y = 1 between two points
    S.between = function (node, a, b, thickness) {
      var d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1e-6, y = [d[0] / len, d[1] / len, d[2] / len];
      var x = norm(cross(Math.abs(y[1]) > 0.99 ? [1, 0, 0] : [0, 1, 0], y)), z = cross(x, y), m = node.matrix || (node.matrix = mat()), t = thickness || 1;
      m[0] = x[0] * t; m[1] = x[1] * t; m[2] = x[2] * t; m[4] = d[0]; m[5] = d[1]; m[6] = d[2]; m[8] = z[0] * t; m[9] = z[1] * t; m[10] = z[2] * t;
      m[12] = a[0]; m[13] = a[1]; m[14] = a[2];
    };

    var ground = opt.ground === false ? null : S.add({ geo: upload({ v: [-300, 0, -300, 0, 1, 0, 300, 0, -300, 0, 1, 0, 300, 0, 300, 0, 1, 0, -300, 0, 300, 0, 1, 0], i: [0, 2, 1, 0, 3, 2] }),
      mode: "ground", color: opt.groundColor || "#202a35", spec: 0.06, shine: 12 });
    if (ground) ground.mode = 2;

    function update(n, parent) {
      var m = n.matrix || compose(local, n.pos, n.rot, n.scale);
      if (parent) mul(parent, m, n.world); else n.world.set(m);
      normalMatrix(n.world, n.normal);
      for (var i = 0; i < n.children.length; i++) update(n.children[i], n.world);
    }
    function shown(n) { for (; n; n = n.parent) if (!n.visible) return false; return true; }
    function draw(n) {
      gl.bindVertexArray(n.geo.vao);
      if (n.geo.indexed) gl.drawElements(n.geo.prim, n.geo.count, gl.UNSIGNED_SHORT, 0); else gl.drawArrays(n.geo.prim, 0, n.geo.count);
    }
    function eye() {
      var c = S.camera, ce = Math.cos(c.el);
      return [c.target[0] + c.dist * ce * Math.sin(c.az), c.target[1] + c.dist * Math.sin(c.el), c.target[2] + c.dist * ce * Math.cos(c.az)];
    }

    S.render = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(2, Math.round(canvas.clientWidth * dpr)), h = Math.max(2, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      var i, n, list = [], see = [], halos = [], cam = eye(), c = S.camera, u;
      for (i = 0; i < trails.length; i++) trails[i].sync();
      if (ground) { ground.pos[0] = Math.round(c.target[0]); ground.pos[2] = Math.round(c.target[2]); }
      for (i = 0; i < roots.length; i++) update(roots[i], null);
      for (i = 0; i < nodes.length; i++) { n = nodes[i]; if (n.geo && n.geo.count && shown(n)) (n.mode === 3 ? halos : n.alpha < 1 ? see : list).push(n); }

      // the shadow map: the scene's depth seen from the light, snapped to whole texels so that it does not shimmer
      var L = S.light, lx = norm(cross([0, 1, 0], L)), ly = cross(L, lx), texel = 2 * range / res, f = c.target;
      var fx = Math.round(dot(f, lx) / texel) * texel, fy = Math.round(dot(f, ly) / texel) * texel, fz = dot(f, L);
      var focus = [lx[0] * fx + ly[0] * fy + L[0] * fz, lx[1] * fx + ly[1] * fy + L[1] * fz, lx[2] * fx + ly[2] * fy + L[2] * fz];
      var lightVP = mul(ortho(range, 0.1, range * 6), lookAt([focus[0] + L[0] * range * 3, focus[1] + L[1] * range * 3, focus[2] + L[2] * range * 3], focus, [0, 1, 0]), mat());
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, res, res);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT);
      gl.useProgram(depth.p);
      gl.uniformMatrix4fv(depth.u.uLightVP, false, lightVP);
      for (i = 0; i < list.length; i++) if (list[i].cast) { gl.uniformMatrix4fv(depth.u.uModel, false, list[i].world); draw(list[i]); }

      // the picture
      // on a stage narrower than 16:10 the view opens up vertically, so that the scene keeps its width
      var fov = w / h < 1.6 ? 2 * Math.atan(Math.tan(c.fov / 2) * 1.6 * h / w) : c.fov;
      mul(perspective(fov, w / h, 0.1, 400), lookAt(cam, c.target, [0, 1, 0]), S.viewProj);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.clearColor(bg[0], bg[1], bg[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.cullFace(gl.BACK);
      gl.useProgram(main.p); u = main.u;
      gl.uniformMatrix4fv(u.uViewProj, false, S.viewProj); gl.uniformMatrix4fv(u.uLightVP, false, lightVP);
      gl.uniform3fv(u.uCam, cam); gl.uniform3fv(u.uLight, L); gl.uniform3fv(u.uFog, bg); gl.uniform3fv(u.uFocus, c.target);
      gl.uniform4f(u.uStage, S.fog[0], S.fog[1], S.pool, S.cell);
      gl.uniform1f(u.uTexel, 1 / res); gl.uniform1f(u.uNormalBias, texel * 1.5);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.uniform1i(u.uShadowMap, 0);
      function paint(n) {
        gl.uniformMatrix4fv(u.uModel, false, n.world); gl.uniformMatrix3fv(u.uNormalMat, false, n.normal);
        gl.uniform3fv(u.uColor, n.color); gl.uniform3fv(u.uEmissive, n.emissive);
        gl.uniform4f(u.uMat, n.spec, n.shine, n.alpha, n.mode);
        if (n.double) gl.disable(gl.CULL_FACE); else gl.enable(gl.CULL_FACE);
        draw(n);
      }
      for (i = 0; i < list.length; i++) paint(list[i]);
      if (see.length || halos.length) {
        function far(n) { return -Math.hypot(n.world[12] - cam[0], n.world[13] - cam[1], n.world[14] - cam[2]); }
        see.sort(function (a, b) { return far(a) - far(b); });
        gl.enable(gl.BLEND); gl.depthMask(false);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        for (i = 0; i < see.length; i++) paint(see[i]);
        gl.blendFunc(gl.ONE, gl.ONE);
        for (i = 0; i < halos.length; i++) paint(halos[i]);
        gl.disable(gl.BLEND); gl.depthMask(true);
      }
      gl.bindVertexArray(null);
    };

    // where a point of the scene falls on the canvas, in CSS pixels
    S.project = function (p) {
      var m = S.viewProj, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
      return [(0.5 + 0.5 * (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w) * canvas.clientWidth,
        (0.5 - 0.5 * (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) * canvas.clientHeight, w > 0];
    };

    // the point of the horizontal plane at height y that lies under a pixel of the canvas, as [x, z]
    S.pick = function (px, py, y) {
      var m = S.viewProj, nx = 2 * px / canvas.clientWidth - 1, ny = 1 - 2 * py / canvas.clientHeight;
      var a = m[0] - nx * m[3], b = m[8] - nx * m[11], c = nx * (m[7] * y + m[15]) - (m[4] * y + m[12]);
      var d = m[1] - ny * m[3], e = m[9] - ny * m[11], f = ny * (m[7] * y + m[15]) - (m[5] * y + m[13]), det = a * e - b * d;
      if (Math.abs(det) < 1e-12) return null;
      var x = (c * e - b * f) / det, z = (a * f - c * d) / det;
      return m[3] * x + m[7] * y + m[11] * z + m[15] > 0 ? [x, z] : null;
    };

    // drag to look around; a vertical swipe on a touch screen still scrolls the page
    var grab = null;
    canvas.addEventListener("pointerdown", function (e) { grab = [e.clientX, e.clientY]; S.touched = true; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} });
    canvas.addEventListener("pointermove", function (e) {
      if (!grab) return;
      S.camera.az -= (e.clientX - grab[0]) * 0.008;
      S.camera.el = Math.max(0.06, Math.min(1.45, S.camera.el + (e.clientY - grab[1]) * 0.006));
      grab = [e.clientX, e.clientY];
    });
    function release() { grab = null; }
    canvas.addEventListener("pointerup", release); canvas.addEventListener("pointercancel", release);
    canvas.addEventListener("keydown", function (e) {
      var d = { ArrowLeft: [0.1, 0], ArrowRight: [-0.1, 0], ArrowUp: [0, 0.06], ArrowDown: [0, -0.06] }[e.key];
      if (!d) return;
      e.preventDefault(); S.touched = true;
      S.camera.az += d[0]; S.camera.el = Math.max(0.06, Math.min(1.45, S.camera.el + d[1]));
    });

    S.dispose = function () { var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); };
    return S;
  };
})();
