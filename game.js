const clip = $(".media video");
let visible = false;
function playback() {
  if (visible && !window.still && !modal.open) clip.play().catch(() => {});
  else clip.pause();
}
new IntersectionObserver(
  ([e]) => {
    visible = e.isIntersecting;
    if (!visible || !window.still) playback();
  },
  { threshold: 0.35 },
).observe(clip);
new MutationObserver(playback).observe(modal, {
  attributes: true,
  attributeFilter: ["open"],
});
pause.addEventListener("click", playback);
all("#reels button").forEach(
  (b) =>
    (b.onclick = () => {
      all("#reels button").forEach((k) =>
        k.setAttribute("aria-pressed", k === b),
      );
      clip.src = "assets/clip" + b.dataset.time + ".mp4";
      clip.play().catch(() => {});
    }),
);
const items = [
  "Coca-Cola",
  "Hambúrguer",
  "Batata frita",
  "Pizza",
  "Pipoca",
  "Cachorro-quente",
  "Frango frito",
];
const icons = ["🥤", "🍔", "🍟", "🍕", "🍿", "🌭", "🍗"];
const brands = {
  bk: ["Burger King", "Balcão de pedidos"],
  maestro: ["Maestro Pizza", "Balcão de retirada"],
  texas: ["Texas Chicken", "Balcão de pedidos"],
  amc: ["AMC Theatres", "Bomboniere do cinema"],
};
const combos = [
  [1, 2, "bk", "BK-12", "Um clássico com pão, carne e batatas crocantes."],
  [
    4,
    5,
    "amc",
    "AMC-45",
    "No cinema, junte milho estourado e salsicha no pão.",
  ],
  [
    2,
    6,
    "texas",
    "TX-26",
    "Dois fritos, um vem com osso e o outro em palitos.",
  ],
  [2, 3, "maestro", "MP-23", "Uma fatia de queijo e pepperoni com batatas."],
  [1, 6, "bk", "BK-16", "Um sanduíche de carne e uma coxa crocante."],
  [3, 6, "maestro", "MP-36", "Uma fatia de pizza e uma coxa de frango."],
];
const storageKey = "emoji-coke-coupons-v1";
let picks = [],
  won = new Set(),
  hintIndex = 0;
try {
  for (const i of JSON.parse(localStorage.getItem(storageKey) || "[]"))
    if (Number.isInteger(i) && combos[i]) won.add(i);
} catch {}
function album() {
  $("#count").textContent = won.size + " / " + combos.length;
  $("#collection").replaceChildren();
  combos.forEach(([a, b, key], i) => {
    let btn = document.createElement("button");
    btn.disabled = !won.has(i);
    btn.textContent =
      "0" + (i + 1) + "  ·  " + (btn.disabled ? "? ? ?" : brands[key][0]);
    if (!btn.disabled)
      btn.onclick = () => {
        picks = [0, a, b];
        update(true);
      };
    $("#collection").append(btn);
  });
}
function choose(i) {
  if (picks.includes(i)) picks = picks.filter((n) => n !== i);
  else if (picks.length === 3) picks = [i];
  else picks.push(i);
  update();
}
items.forEach((item, i) => {
  const b = document.createElement("button");
  b.textContent = icons[i];
  b.title = item;
  b.setAttribute("aria-label", item);
  b.onclick = () => choose(i);
  $("#keys").append(b);
});
window.refreshSlots = () => {
  all("#slots button").forEach((slot, i) => {
    const img = all("#keys button")[picks[i]]?.querySelector("img");
    if (img) slot.replaceChildren(img.cloneNode());
  });
};
function update(replay = false) {
  const id = combos.findIndex(([a, b]) =>
    [0, a, b].every((n) => picks.includes(n)),
  );
  const valid = id >= 0;
  all("#keys button").forEach((b, i) =>
    b.setAttribute("aria-pressed", picks.includes(i)),
  );
  $("#slots").replaceChildren();
  for (let i = 0; i < 3; i++) {
    const slot = document.createElement("button"),
      v = picks[i];
    slot.disabled = v === undefined;
    slot.textContent = icons[v] || "?";
    const thumb = all("#keys button")[v]?.querySelector("img");
    if (thumb) slot.replaceChildren(thumb.cloneNode());
    slot.setAttribute(
      "aria-label",
      slot.disabled ? "Espaço livre" : "Remover " + items[v],
    );
    slot.onclick = () => choose(v);
    $("#slots").append(slot);
  }
  $("#ticket").hidden = $("#again").hidden = !valid;
  $("#combos").classList.toggle("success", valid);
  let message =
    picks.length === 3
      ? picks.includes(0)
        ? "Quase! Troque um alimento ou peça uma dica."
        : "Faltou a Coca-Cola! Troque um dos emojis."
      : "";
  if (valid) {
    const [a, b, key, code] = combos[id],
      [name, place] = brands[key];
    message = won.has(id)
      ? "Combo encontrado! Reveja seu cupom."
      : "Acertou! Novo cupom desbloqueado.";
    won.add(id);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...won]));
    } catch {}
    $("#brandLogo").src = "assets/" + key + ".png";
    $("#brandLogo").alt = name;
    $("#partner").textContent = name;
    $("#meal").textContent =
      items[a] + " + " + items[b].toLowerCase() + " + Coca-Cola";
    $("#place").textContent = "Retirada simulada • " + place;
    $("#code").textContent = "DEMO-" + code;
    if (!window.still)
      $("#ticket").animate(
        [{ opacity: 0, transform: "translateY(30px) rotate(-5deg)" }, {}],
        { duration: 420 },
      );
    if (innerWidth <= 760 || replay)
      requestAnimationFrame(() =>
        $(".prize").scrollIntoView({ block: "center" }),
      );
  }
  $("#status").textContent = message;
  $("#fallback").textContent = (picks.length ? picks : [0])
    .map((i) => icons[i])
    .join(" ");
  window.comboState = { picks: [...picks], valid };
  album();
}
$("#hint").onclick = () => {
  const left = combos.filter((_, i) => !won.has(i));
  $("#status").textContent =
    "🥤 + " +
    (left.length ? left : combos)[
      hintIndex++ % (left.length || combos.length)
    ][4];
};
$("#again").onclick = $("#clear").onclick = () => {
  picks = [];
  update();
  if (innerWidth <= 760) $("#keys").scrollIntoView({ block: "center" });
};
update();
