const $ = (s) => document.querySelector(s),
  all = (s) => document.querySelectorAll(s);
const modal = $("dialog"),
  film = $("dialog video");
all(".watch").forEach(
  (btn) =>
    (btn.onclick = () => {
      modal.showModal();
      film.play().catch(() => {});
    }),
);
modal.onclick = (e) => {
  if (e.target !== film) modal.close();
};
modal.onclose = () => film.pause();
$("#menu").onclick = () =>
  $("#menu").setAttribute("aria-expanded", $("nav").classList.toggle("open"));
$("nav").onclick = () => {
  if ($("nav").classList.contains("open")) $("#menu").click();
};
$("#share").onclick = async () => {
  const url = location.href.split("#")[0];
  if (location.protocol === "file:") {
    prompt("Endereço local do projeto", url);
    return;
  }
  try {
    if (navigator.share) await navigator.share({ title: document.title, url });
    else {
      await navigator.clipboard.writeText(url);
      $("#toast").textContent = "Link copiado!";
      setTimeout(() => ($("#toast").textContent = ""), 2500);
    }
  } catch (e) {
    if (e.name !== "AbortError") prompt("Copie o link", url);
  }
};
const pause = $("#pause");
function toggle(value) {
  window.still = value;
  pause.textContent = value ? "▶" : "Ⅱ";
  pause.setAttribute(
    "aria-label",
    value ? "Retomar animações" : "Pausar animações",
  );
  document.documentElement.style.scrollBehavior = value ? "auto" : "smooth";
  parallax();
}
function parallax() {
  const p = window.still ? 0 : Math.min(scrollY, innerHeight);
  $(".dots").style.transform = "translateY(" + p * 0.27 + "px)";
  $(".orbit").style.transform = "translateY(" + p * 0.13 + "px)";
  $(".copy").style.transform = "translateY(" + Math.min(20, p * 0.06) + "px)";
  const media = $(".media"),
    y = window.still
      ? 0
      : Math.max(
          -50,
          Math.min(
            50,
            ($("#ideia").getBoundingClientRect().top - innerHeight * 0.25) *
              0.12,
          ),
        );
  media.style.transform = "translateY(" + y + "px) rotate(-4deg)";
}
toggle(matchMedia("(prefers-reduced-motion: reduce)").matches);
pause.onclick = () => toggle(!window.still);
addEventListener("scroll", parallax, { passive: true });
const observer = new IntersectionObserver((entries) =>
  entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    if (!window.still)
      target.animate([{ opacity: 0, translate: "0 55px" }, {}], {
        duration: 750,
        easing: "ease-out",
      });
    observer.unobserve(target);
  }),
);
all(".chapter>div,figure,.metrics>div").forEach((el) => observer.observe(el));
