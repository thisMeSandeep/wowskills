const $ = (selector) => document.querySelector(selector);
const statusText = $(".sr");
$("#theme").onclick = () => {
  const dark = document.body.dataset.theme !== "dark";
  document.body.dataset.theme = dark ? "dark" : "light";
  $("#theme").setAttribute("aria-pressed", dark);
};
const angles = (n, render) => Array.from({ length: n }, (_, i) => render(i, (Math.PI * 2 * i) / n)).join("");
$("#bloom").innerHTML = angles(12, (i) => '<use href="#petal" transform="rotate(' + i * 30 + ')"/>');
$("#edge").setAttribute(
  "d",
  "M" +
    angles(360, (i, a) => {
      const r = 48 + 1.65 * Math.cos(22 * a);
      return (r * Math.cos(a)).toFixed(2) + " " + (r * Math.sin(a)).toFixed(2) + " ";
    }) +
    "Z",
);
// A fixed pattern keeps the tree line the same across the three prints.
let trees = "";
for (let i = 0; i < 96; i++) {
  const right = i % 2,
    distance = ((i * 37) % 96) / 96;
  const x = right ? 300 - distance * 112 : distance * 122;
  const y = 235 + 10 * distance;
  const h = (1.55 - distance * 1.35) * (0.35 + ((i * 23) % 31) / 39);
  trees +=
    '<use href="#fir" fill="#0a334a" transform="translate(' + x + " " + (y - 32 * h) + ") scale(" + h + ')"/>';
}
for (const [x, y, s] of [
  [8, 179, 3.9],
  [35, 231, 2.9],
  [65, 247, 1.9],
  [84, 287, 1],
  [298, 188, 4.1],
  [270, 225, 2.8],
  [253, 268, 1.8],
  [233, 292, 1.2],
]) {
  trees += '<use href="#fir" fill="#082237" transform="translate(' + x + " " + y + ") scale(" + s + ')"/>';
}
$("#woods").innerHTML = trees;
const glyphs = {
  open: "M3 8V6Q3 4 5 4H10L13 7H19Q21 7 21 9V10M3 10H21L19 20H5ZM3 8V10",
  warm: "M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M5 19L6.5 17.5M17.5 6.5L19 5M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12",
  replay: "M4 5V11H10M4 11A8.5 8.5 0 1 1 7 19",
  done: "M4 12L10 18L20 6",
};
function label(button, icon, words) {
  button.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    glyphs[icon] +
    '"/></svg>' +
    words;
}
function showMode(view) {
  document.body.dataset.mode = view;
  document.querySelectorAll("[data-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === view));
  $("#hint").textContent =
    view === "icons"
      ? "Switch to illustrations to try the three steps."
      : "Try each illustration, or switch to basic icons to compare.";
}
for (const button of document.querySelectorAll("[data-view]"))
  button.onclick = () => showMode(button.dataset.view);
function folder(isOpen) {
  $(".files").classList.toggle("open", isOpen);
  label($("#open"), "open", isOpen ? "Close folder" : "Open folder");
}
function sky(isWarm) {
  $(".review").classList.toggle("warm", isWarm);
  label($("#warm"), isWarm ? "replay" : "warm", isWarm ? "Restore blue sky" : "Warm the sky");
}
$("#open").onclick = () => {
  const next = !$(".files").classList.contains("open");
  folder(next);
  statusText.textContent = next
    ? "Three drafts show the same lake at twilight, sunset and midday."
    : "Folder closed.";
};
$("#warm").onclick = () => {
  const next = !$(".review").classList.contains("warm");
  sky(next);
  statusText.textContent = next
    ? "The blue sky turns peach. Mira says “Love this sunset!”"
    : "The sky is blue again.";
};
let timer;
function resetStamp() {
  clearTimeout(timer);
  $(".approval").classList.remove("stamping");
  label($("#stampButton"), "replay", "Replay stamp");
}
$("#stampButton").onclick = () => {
  resetStamp();
  void $("#stamp").getBoundingClientRect();
  $(".approval").classList.add("stamping");
  label($("#stampButton"), "done", "Approved");
  statusText.textContent = "The sunset poster is approved for print.";
  timer = setTimeout(resetStamp, 1900);
};
function reset() {
  folder(false);
  sky(false);
  resetStamp();
  showMode("illustrations");
}
$("#reset").onclick = () => {
  reset();
  statusText.textContent = "Demo reset.";
};
reset();
