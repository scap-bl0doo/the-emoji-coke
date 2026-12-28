import * as T from "three";
const el = document.querySelector("#model");
let drag = null,
  angle = 0,
  x = 0,
  y = 0;
el.onpointerdown = (e) => {
  el.setPointerCapture(e.pointerId);
  drag = e.clientX;
};
el.onlostpointercapture = () => (drag = null);
addEventListener("pointermove", (e) => {
  x = e.clientX / innerWidth - 0.5;
  y = e.clientY / innerHeight - 0.5;
  if (drag !== null) {
    angle += ((e.clientX - drag) * 7) / el.clientWidth;
    drag = e.clientX;
  }
});
el.onkeydown = (e) => {
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    angle += e.key === "ArrowLeft" ? -0.45 : 0.45;
  }
};
function start() {
  const r = new T.WebGLRenderer({ alpha: true, antialias: true }),
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 60);
  camera.position.z = 14;
  function resize() {
    const s = Math.min(1400, el.clientWidth * devicePixelRatio);
    el.dataset.paused = "0";
    r.setSize(s, s, false);
  }
  resize();
  addEventListener("resize", resize);
  const V = (...a) => new T.Vector3(...a);
  function group(parent = scene) {
    let g = new T.Group();
    parent.add(g);
    return g;
  }
  function mat(color, roughness = 0.36) {
    return new T.MeshStandardMaterial({ color, roughness });
  }
  function add(p, g, m, a = 0, b = 0, c = 0) {
    const o = new T.Mesh(g, m);
    p.add(o);
    o.position.set(a, b, c);
    return o;
  }
  function ball(p, m, a, b, c, w, h = w, d = w) {
    let o = add(p, new T.SphereGeometry(1, 48, 32), m, a, b, c);
    o.scale.set(w, h, d);
    return o;
  }
  function light(color, p, x, y, z) {
    const l = new T.DirectionalLight(color, p);
    l.position.set(x, y, z);
    scene.add(l);
  }
  scene.add(new T.HemisphereLight(0xfffaff, 0xffc4c4, 1.48));
  light(0xfff6ee, 2.08, -4, 6, 4);
  light(0xfff4fa, 1.05, 5, 1, 3);
  light(0xffe7cc, 3, 3, 4, -4);
  const tilt = group(),
    cup = group(tilt),
    red = mat(0xd50009, 0.29),
    white = mat(0xf6f5fa, 0.4),
    grey = mat(0xbdb6c1),
    dark = mat(0x381523);
  function lathe(points, m) {
    return add(
      cup,
      new T.LatheGeometry(
        points.map((a) => new T.Vector2(...a)),
        144,
      ),
      m,
    );
  }
  lathe(
    [
      [0, -2.78],
      [1.01, -2.78],
      [1.065, -2.76],
      [1.085, -2.71],
      [1.39, 1.68],
      [0, 1.68],
    ],
    white,
  );
  lathe(
    [
      [1.362, 1.39],
      [1.45, 1.45],
      [1.45, 1.52],
    ],
    grey,
  );
  lathe(
    [
      [1.361, 1.43],
      [1.49, 1.48],
      [1.51, 1.51],
      [1.5, 1.74],
      [1.48, 1.77],
      [1.38, 1.79],
      [1.35, 1.86],
      [1.31, 1.89],
      [1.18, 1.89],
      [1.15, 1.84],
      [0.54, 1.84],
      [0.5, 1.91],
      [0.46, 1.93],
      [0.2, 1.93],
      [0.16, 1.78],
      [0, 1.78],
    ],
    white,
  );
  const ribs = new T.InstancedMesh(
    new T.CylinderGeometry(0.012, 0.012, 0.2, 6),
    white,
    250,
  );
  for (let i = 0; i < 250; i++) {
    let a = (i * Math.PI) / 125;
    ribs.setMatrixAt(
      i,
      new T.Matrix4().makeTranslation(
        1.5 * Math.sin(a),
        1.63,
        1.5 * Math.cos(a),
      ),
    );
  }
  cup.add(ribs);
  const tex = document.createElement("canvas");
  tex.width = 2048;
  tex.height = 512;
  const ctx = tex.getContext("2d");
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, 2048, 512);
  ctx.filter = "blur(2px)";
  ctx.drawImage(document.querySelector("header img"), 525, 68, 998, 368);
  const pixels = ctx.getImageData(0, 0, 2048, 512).data;
  const band = mat(0xdc0007, 0.32);
  band.vertexColors = true;
  const sleeve = add(
    cup,
    new T.CylinderGeometry(1.336, 1.2, 1.98, 480, 130, true),
    band,
    0,
    -0.36,
  );
  sleeve.rotation.y = Math.PI;
  const { position: pos, uv } = sleeve.geometry.attributes,
    colors = [];
  for (let i = 0; i < pos.count; i++) {
    const u = Math.round(uv.getX(i) * 2047),
      v = Math.round((1 - uv.getY(i)) * 511);
    const h = pixels[(v * 2048 + u) * 4] / 255;
    pos.setXYZ(
      i,
      pos.getX(i) * (1 + 0.027 * h),
      pos.getY(i),
      pos.getZ(i) * (1 + 0.027 * h),
    );
    colors.push(1 - 0.24 * h, 1, 1);
  }
  sleeve.geometry.setAttribute(
    "color",
    new T.Float32BufferAttribute(colors, 3),
  );
  sleeve.geometry.computeVertexNormals();
  lathe(
    [
      [1.174, -1.37],
      [1.2, -1.35],
      [1.2, -1.33],
    ],
    red,
  );
  lathe(
    [
      [1.336, 0.626],
      [1.332, 0.644],
      [1.31, 0.65],
    ],
    red,
  );
  const path = new T.CurvePath();
  path.add(new T.LineCurve3(V(0, 1.79, 0), V(0, 2.55, 0)));
  let bend = new T.QuadraticBezierCurve3(
    V(0, 2.55, 0),
    V(0, 2.9, 0),
    V(-0.36, 2.9, 0),
  );
  path.add(bend);
  path.add(new T.LineCurve3(V(-0.36, 2.9, 0), V(-1.88, 2.9, 0)));
  add(cup, new T.TubeGeometry(path, 72, 0.143, 36), red);
  for (let i = 0; i <= 7; i++) {
    let o = add(cup, new T.TorusGeometry(0.145, 0.022, 10, 36), red);
    o.position.copy(bend.getPoint(i / 7));
    o.quaternion.setFromUnitVectors(V(0, 0, 1), bend.getTangent(i / 7));
  }
  ball(cup, mat(0x740006), -1.88, 2.9, 0, 0.008, 0.14, 0.14);
  const gold = mat(0xffb400, 0.28),
    heart = mat(0xef001a, 0.22);
  function patch(parent, m, draw, z) {
    const s = new T.Shape();
    draw(s);
    let geo = new T.ExtrudeGeometry(s, {
      depth: 0.024,
      bevelThickness: 0.016,
      bevelSize: 0.012,
      bevelSegments: 4,
    });
    let points = geo.attributes.position;
    const verts = [];
    function split(a, b, c) {
      const ab = a.distanceToSquared(b),
        bc = b.distanceToSquared(c),
        ca = c.distanceToSquared(a);
      if (Math.max(ab, bc, ca) < 0.014) {
        verts.push(...a.toArray(), ...b.toArray(), ...c.toArray());
        return;
      }
      if (ab >= bc && ab >= ca) {
        let mid = a.clone().lerp(b, 0.5);
        split(a, mid, c);
        split(mid, b, c);
      } else if (bc >= ca) split(b, c, a);
      else split(c, a, b);
    }
    for (let i = 0; i < points.count; i += 3)
      split(...[0, 1, 2].map((j) => V().fromBufferAttribute(points, i + j)));
    geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    const v = geo.attributes.position;
    for (let i = 0; i < v.count; i++)
      v.setZ(
        i,
        v.getZ(i) + Math.sqrt(Math.max(0, 1 - v.getX(i) ** 2 - v.getY(i) ** 2)),
      );
    geo.computeVertexNormals();
    return add(parent, geo, m, 0, 0, z);
  }
  function emoji(love) {
    const g = group();
    ball(g, gold, 0, 0, 0, 1);
    for (let k of [-1, 1]) {
      const a = k * 0.417;
      if (love)
        patch(
          g,
          heart,
          (s) => {
            s.moveTo(a, -0.09);
            s.bezierCurveTo(a - 0.68, 0.32, a - 0.18, 0.69, a, 0.387);
            s.bezierCurveTo(a + 0.18, 0.69, a + 0.68, 0.32, a, -0.09);
          },
          0.045,
        );
      else if (k === 1) ball(g, dark, a, 0.19, 0.91, 0.11, 0.187, 0.065);
      else
        add(
          g,
          new T.TubeGeometry(
            new T.QuadraticBezierCurve3(
              V(-0.62, 0.14, 0.795),
              V(-0.41, 0.43, 0.909),
              V(-0.21, 0.14, 0.98),
            ),
            18,
            0.054,
            12,
          ),
          dark,
        );
    }
    patch(
      g,
      dark,
      (s) => {
        s.moveTo(-0.54, -0.21);
        s.quadraticCurveTo(0, -0.38, 0.54, -0.21);
        s.bezierCurveTo(0.4, -0.87, -0.4, -0.87, -0.54, -0.21);
      },
      0.052,
    );
    patch(
      g,
      love ? white : mat(0xff4474),
      (s) => {
        if (love) {
          s.moveTo(-0.42, -0.265);
          s.quadraticCurveTo(0, -0.39, 0.42, -0.265);
          s.quadraticCurveTo(0, -0.59, -0.42, -0.265);
        } else {
          s.moveTo(-0.2, -0.53);
          s.quadraticCurveTo(0.04, -0.43, 0.32, -0.46);
          s.bezierCurveTo(0.4, -0.94, -0.13, -1, -0.2, -0.53);
        }
      },
      0.102,
    );
    return g;
  }
  const face = emoji(true),
    wink = emoji(false),
    burger = group();
  const bun = mat(0xee8220),
    seed = mat(0xffdf9b);
  ball(burger, bun, 0, 0.27, 0, 1, 0.56, 1);
  ball(burger, bun, 0, -0.53, 0, 0.96, 0.28, 0.96);
  ball(burger, mat(0x63240c), 0, -0.285, 0, 1.02, 0.21, 1.02);
  const cheese = add(
    burger,
    new T.BoxGeometry(1.62, 0.1, 1.62),
    gold,
    0,
    -0.11,
  );
  cheese.rotation.y = 0.62;
  ball(burger, red, 0, 0.038, 0, 0.975, 0.13, 0.975);
  const green = mat(0x68bd12);
  for (let i = 0; i < 17; i++)
    ball(
      burger,
      green,
      0.84 * Math.sin(i * 0.37),
      0.14 + 0.035 * Math.sin(i * 4),
      0.84 * Math.cos(i * 0.37),
      0.24,
      0.084,
      0.24,
    );
  for (let i = 1; i < 34; i++) {
    let d = Math.sqrt(i / 38),
      a = i * 2.4;
    ball(
      burger,
      seed,
      d * Math.sin(a),
      0.28 + 0.56 * Math.sqrt(1 - d * d),
      d * Math.cos(a),
      0.027,
      0.022,
      0.07,
    ).rotation.y = a;
  }
  face.scale.setScalar(0.718);
  wink.scale.setScalar(0.54);
  burger.scale.setScalar(0.72);
  let t = 0,
    last = 0,
    rot = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (scrollY > innerHeight * 1.25 || document.querySelector("dialog").open)
      return;
    const still = window.still,
      dt = Math.min(0.05, (now - last) / 1000);
    if (still && last && rot === angle && el.dataset.paused === "1") return;
    el.dataset.paused = still ? "1" : "0";
    last = now;
    if (!still) t += dt;
    let sx = still ? 0 : x,
      sy = still ? 0 : y,
      p = still ? 0 : scrollY / innerHeight;
    rot = still ? angle : rot + (angle - rot) * Math.min(1, dt * 13);
    tilt.rotation.set(
      0.19 + sy * 0.29 + p * 0.61,
      0,
      -0.215 + 0.035 * Math.sin(t * 1.3) + p * 0.5,
    );
    tilt.position.set(
      0.05 + sx * 0.19,
      0.01 + 0.09 * Math.sin(t * 1.7) - sy * 0.2 + p * 1.1,
      0,
    );
    cup.rotation.y = rot + sx * 0.65 + 0.11 * Math.sin(t) + p * 3.7;
    face.position.set(
      2.78 + 0.33 * sx,
      1.88 + 0.12 * Math.sin(t * 1.6) - sy * 0.48 + p * 2,
      1,
    );
    face.rotation.set(
      -0.15 + sy * 0.3,
      -0.37 + sx * 0.4,
      -0.27 + 0.13 * Math.sin(t),
    );
    wink.position.set(
      2.56 - 0.35 * sx,
      -1.36 + 0.11 * Math.cos(t * 2) + sy * 0.4 + p * 2.9,
      2,
    );
    wink.rotation.set(0.15, -0.24 + sx * 0.3, 0.26 + 0.14 * Math.sin(t));
    burger.position.set(
      -2.65 - 0.43 * sx,
      -1.38 + 0.14 * Math.sin(t * 1.8) + sy * 0.4 + p * 0.6,
      1,
    );
    burger.rotation.set(0.33, 0.5 + t * 0.24, 0.32 + 0.1 * Math.sin(t));
    r.render(scene, camera);
  }
  frame(performance.now());
  el.replaceChildren(r.domElement);
  // Food models for the emoji keyboard and the live combo stage.
  const stage = document.querySelector("#stage"),
    shop = new T.Scene();
  const view = new T.OrthographicCamera(-4, 4, 2.55, -2.55, 0.1, 60);
  view.position.z = 14;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  scene.children.filter((o) => o.isLight).forEach((o) => shop.add(o.clone()));
  const fries = new T.Group(),
    pizza = new T.Group(),
    pop = new T.Group(),
    dog = new T.Group(),
    chicken = new T.Group();
  const food = [cup.clone(), burger.clone(), fries, pizza, pop, dog, chicken];
  const cream = mat(0xffe5a0),
    potato = mat(0xffc126),
    toast = mat(0xca4b09),
    meat = mat(0xaa260d);
  const box = (p, m, x, y, z, w, h, d) =>
    add(p, new T.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (p, m, x, y, z, top, bot, h) =>
    add(p, new T.CylinderGeometry(top, bot, h, 48), m, x, y, z);
  let stateSeed = 178;
  function rand() {
    stateSeed = (stateSeed * 16807) % 2147483647;
    return stateSeed / 2147483647;
  }
  for (let i = 0; i < 18; i++) {
    let x = ((i % 6) - 2.5) * 0.23;
    box(
      fries,
      i % 3 ? potato : gold,
      x,
      0.46 + rand() * 0.29,
      (Math.floor(i / 6) - 1) * 0.21,
      0.18,
      0.9 + rand() * 0.52,
      0.17,
    ).rotation.z = -x * 0.43 + rand() * 0.13;
  }
  cyl(fries, red, 0, -0.25, 0, 0.88, 0.63, 1.22).scale.z = 0.66;
  cyl(fries, white, 0, 0.34, 0, 0.9, 0.89, 0.07).scale.z = 0.66;
  ball(fries, gold, 0, -0.22, 0.514, 0.27, 0.27, 0.05);
  const triangle = new T.Shape();
  triangle.moveTo(0, -1.12);
  triangle.lineTo(-0.98, 0.68);
  triangle.quadraticCurveTo(0, 1.05, 0.98, 0.68);
  triangle.closePath();
  add(
    pizza,
    new T.ExtrudeGeometry(triangle, {
      depth: 0.16,
      bevelSize: 0.045,
      bevelThickness: 0.05,
    }),
    potato,
  );
  add(
    pizza,
    new T.TubeGeometry(
      new T.QuadraticBezierCurve3(
        V(-0.94, 0.66, 0.17),
        V(0, 1.02, 0.17),
        V(0.94, 0.66, 0.17),
      ),
      32,
      0.17,
      20,
    ),
    bun,
  );
  for (const k of [-1, 1]) ball(pizza, bun, k * 0.94, 0.66, 0.17, 0.17);
  for (const [x, y] of [
    [0, -0.56],
    [-0.19, -0.09],
    [0.24, 0.04],
    [-0.49, 0.44],
    [0, 0.46],
    [0.48, 0.45],
  ])
    ball(pizza, meat, x, y, 0.22, 0.165, 0.165, 0.042);
  for (let i = 0; i < 8; i++)
    ball(
      pizza,
      cream,
      (rand() - 0.5) * 0.8,
      rand() * 0.7 - 0.17,
      0.222,
      0.05,
      0.05,
      0.02,
    );
  cyl(pop, white, 0, -0.19, 0, 0.88, 0.61, 1.47);
  for (let i = 0; i < 12; i++) {
    let stripe = add(
      pop,
      new T.CylinderGeometry(
        0.887,
        0.618,
        1.47,
        8,
        1,
        true,
        (i * Math.PI) / 6,
        0.26,
      ),
      red,
      0,
      -0.19,
    );
  }
  cyl(pop, white, 0, 0.54, 0, 0.913, 0.91, 0.09);
  for (let i = 0; i < 51; i++) {
    let rad = 0.8 * Math.sqrt(rand()),
      a = i * 2.4;
    let px = Math.cos(a) * rad,
      pz = Math.sin(a) * rad,
      py = 1 - rad * 0.48 + rand() * 0.14;
    ball(pop, i % 3 ? cream : seed, px, py, pz, 0.18, 0.17, 0.17);
    ball(pop, white, px + 0.07, py + 0.06, pz, 0.13);
  }
  for (let k of [-1, 1]) ball(dog, bun, 0, -0.06, k * 0.32, 1.15, 0.46, 0.34);
  ball(dog, meat, 0, 0.21, 0, 1.28, 0.325, 0.34);
  const mustard = [];
  for (let i = 0; i <= 60; i++) {
    let a = i / 30 - 1;
    mustard.push(
      V(
        a,
        0.212 + 0.328 * Math.sqrt(1 - (a * a) / 1.64),
        0.125 * Math.sin(a * 16),
      ),
    );
  }
  add(
    dog,
    new T.TubeGeometry(new T.CatmullRomCurve3(mustard), 90, 0.054, 10),
    gold,
  );
  ball(chicken, cream, 0, -0.57, 0, 0.135, 0.69, 0.135);
  for (let k of [-1, 1])
    ball(chicken, white, k * 0.123, -1.12, 0, 0.18, 0.19, 0.18);
  ball(chicken, toast, 0, 0.37, 0, 0.692, 0.834, 0.655);
  ball(chicken, bun, 0, 0.12, 0, 0.56, 0.76, 0.56);
  for (let i = 0; i < 95; i++) {
    let y = rand() * 1.9 - 0.95,
      rad = Math.sqrt(1 - y * y),
      a = rand() * 6.28;
    ball(
      chicken,
      i % 3 ? toast : bun,
      0.64 * rad * Math.sin(a),
      0.35 + 0.78 * y,
      0.62 * rad * Math.cos(a),
      0.058 + rand() * 0.085,
    );
  }
  const sizes = [0.44, 1, 0.86, 0.98, 0.9, 0.96, 0.88],
    angles = [-0.15, 0.1, -0.12, -0.36, 0.1, 0.44, -0.63];
  food.forEach((obj, i) => {
    obj.position.set(0, 0, 0);
    obj.scale.setScalar(sizes[i]);
    obj.rotation.set(i === 5 ? 0.86 : i === 3 ? -0.29 : 0.21, 0, angles[i]);
    shop.add(obj);
    obj.visible = false;
  });
  const keys = document.querySelectorAll("#keys button");
  renderer.setSize(144, 144, false);
  const thumb = new T.OrthographicCamera(-1.49, 1.49, 1.49, -1.49, 0.1, 60);
  thumb.position.z = 14;
  food.forEach((obj, i) => {
    obj.visible = true;
    renderer.render(shop, thumb);
    obj.visible = false;
    const img = new Image();
    img.alt = "";
    img.src = renderer.domElement.toDataURL();
    keys[i].replaceChildren(img);
  });
  window.refreshSlots();
  stage.append(renderer.domElement);
  document.querySelector("#fallback").hidden = true;
  let prev,
    age = 0,
    tick = 0,
    inView = false,
    dirty = true;
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    dirty = true;
  }).observe(stage);
  new ResizeObserver(() => {
    let w = Math.min(1100, Math.round(stage.clientWidth * devicePixelRatio));
    renderer.setSize(w, Math.round(w * 0.6375), false);
    dirty = true;
  }).observe(stage);
  function display(now) {
    requestAnimationFrame(display);
    const state = window.comboState;
    if (!inView || !state || document.querySelector("dialog").open) return;
    const list = state.picks.length ? [...state.picks] : [0];
    if (state.valid) list.splice(1, 0, list.splice(list.indexOf(0), 1)[0]);
    if (prev !== state) {
      age = 0;
      dirty = true;
      prev = state;
    }
    if (window.still && !dirty) return;
    dirty = false;
    age += Math.min(0.05, (now - tick) / 1000);
    tick = now;
    const t = window.still ? 0 : now * 0.001,
      progress = window.still ? 1 : Math.min(1, age * 2.6);
    food.forEach((o) => (o.visible = false));
    list.forEach((i, k) => {
      const obj = food[i],
        side = k - (list.length - 1) / 2;
      obj.visible = true;
      const scale =
        list.length === 1
          ? 1.56
          : list.length === 2
            ? 1.31
            : i === 0
              ? 1.47
              : 1.03;
      const bounce = 1 + Math.sin(progress * Math.PI) * 0.12;
      obj.scale.setScalar(sizes[i] * scale * bounce);
      obj.position.set(
        side * (list.length === 2 ? 3.26 : 2.24),
        0.1 +
          0.1 * Math.sin(t * 1.9 + k * 2) -
          (side && list.length === 3 ? 0.4 : 0),
        i === 0 ? 0 : 1,
      );
      obj.rotation.y =
        0.26 * Math.sin(t + k) +
        (!window.still ? x * 0.28 : 0) +
        (state.valid ? Math.PI * 2 * (1 - progress) ** 2 : 0);
      obj.rotation.z = angles[i] + 0.056 * Math.sin(t * 1.5 + k);
    });
    renderer.render(shop, view);
  }
  requestAnimationFrame(display);
}
function init() {
  try {
    start();
  } catch (e) {
    console.warn(e);
    document.querySelector(".hint").hidden = true;
    document.querySelector(".hint").style.display = "none";
    el.removeAttribute("tabindex");
  }
}
if (document.querySelector("header img").complete) init();
else addEventListener("load", init);
