/* The one list of games. The home page and the bar inside each game both read it.

   To add a game:
     1. Put it in games/<slug>/index.html
     2. Add an entry below
     3. Make this the first thing inside the game's <body>:
          <script src="../games.js" data-game="<slug>"></script>

   levelKey is optional: the localStorage key holding the player's current level. */
window.GAMES = [
  {
    slug: "alices-cafe",
    name: "Alice's Café",
    icon: "☕",
    blurb: "Sort the treats, fill the holders, survive the bosses.",
    awning: ["#24407a", "#ffffff"],
    levelKey: "cr2_level",
  },
  {
    slug: "bus-stop",
    name: "Alice's Bus Stop",
    icon: "🚌",
    blurb: "Untangle the crowd and get everyone on the right bus.",
    awning: ["#1f8a70", "#ffe08a"],
    levelKey: "bus1_level",
  },
];

(function () {
  var here = document.currentScript && document.currentScript.dataset.game;
  if (!here) return; // the home page draws its own list

  var css = document.createElement("style");
  css.textContent =
    "body{padding-top:44px!important}" +
    ".gbar{position:fixed;inset:0 0 auto 0;height:44px;z-index:200;display:flex;align-items:center;gap:6px;padding:0 8px;background:#1d2f55;overflow-x:auto;font:600 15px Fredoka,system-ui,sans-serif}" +
    ".gbar a{flex:none;display:flex;align-items:center;justify-content:center;height:36px;min-width:44px;padding:0 10px;border-radius:10px;color:#fff;text-decoration:none;white-space:nowrap}" +
    ".gbar a:first-child{margin-right:auto;padding-left:4px}" +
    ".gbar .g{font-size:20px;opacity:.65}" +
    ".gbar .g[aria-current]{background:rgba(255,255,255,.2);opacity:1}" +
    ".gbar a:focus-visible{outline:3px solid #ffe08a;outline-offset:-3px}";
  document.head.appendChild(css);

  var bar = document.createElement("nav");
  bar.className = "gbar";
  bar.setAttribute("aria-label", "Games");
  function link(href, text, label) {
    var a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    if (label) a.setAttribute("aria-label", label);
    bar.appendChild(a);
    return a;
  }
  link("../", "‹ All games");
  window.GAMES.forEach(function (g) {
    var a = link("../" + g.slug + "/", g.icon, g.name);
    a.className = "g";
    a.title = g.name;
    if (g.slug === here) a.setAttribute("aria-current", "page");
  });
  document.body.appendChild(bar);
})();
