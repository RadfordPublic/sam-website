/* The one list of games, plus the look every page shares.

   To add a game:
     1. Put it in games/<slug>/index.html
     2. Add an entry below. It gets a cottage on the street; `paint` picks the colour.
        (`building` can name a special one drawn in games/index.html.)
     3. Make this the first thing inside the game's <body>:
          <script src="../games.js" data-game="<slug>"></script>
          <script src="../alice.js"></script>
        (alice.js is Alice's purse and the op shop. The top of that file says how to pay out coins.)
        Put its buttons in <header class="controls"> and they sit in the top bar,
        which leaves the whole phone screen for the game.

   Optional: levelKey, the localStorage key holding the player's current level,
   and icon, a 24x24 white SVG drawing for the top bar (otherwise its first letter is used). */
window.GAMES = [
  {
    slug: "alices-cafe",
    name: "Alice's Café",
    blurb: "Sort the treats and survive the fussy regulars.",
    building: "cafe",
    levelKey: "cr2_level",
    icon: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h2a2.500 2.500 0 0 1 0 5h-2M8 3v3M12 3v3"/>',
  },
  {
    slug: "bus-stop",
    name: "Alice's Bus Stop",
    blurb: "Buses replace trains again. Get everyone home.",
    building: "station",
    levelKey: "bus2_level",
    icon: '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11H4zM4 12h16M7 17v3M17 17v3M12 4v8"/>',
  },
  {
    slug: "just-between-us",
    name: "Just between us",
    blurb: "A new word every day. Only you will get these.",
    building: "newsagent",
    icon: '<path d="M3 8h5v5H3zM9.500 8h5v5h-5zM16 8h5v5h-5zM3 15.500h5M9.500 15.500h5"/>',
  },
  {
    slug: "hungry-sams",
    name: "Hungry Sams",
    blurb: "Little Sams, enormous appetites. Send them out to eat the gems.",
    building: "jeweller",
    levelKey: "sams_level",
    icon: '<path d="M4 18 3 7l5 4 4-7 4 7 5-4-1 11zM4 21h16"/>',
  },
  {
    slug: "sam-swap",
    name: "Alice Swap",
    blurb: "Everyone is on the wrong square. Swap them round with the bowl.",
    building: "noodles",
    levelKey: "swap_level",
    icon: '<path d="M3 12h18a9 9 0 0 1-18 0zM8 21h8M7 8V4M12 8V3M17 8V4"/>',
  },
];

/* The light follows the clock. Add ?time=morning, day, evening or night to an address to preview one. */
(function () {
  var forced = new URLSearchParams(location.search).get("time");
  function setTime() {
    var h = new Date().getHours() + new Date().getMinutes() / 60;
    var t = h < 5.5 ? "night" : h < 9 ? "morning" : h < 17.5 ? "day" : h < 20.75 ? "evening" : "night";
    document.documentElement.dataset.time = /^(morning|day|evening|night)$/.test(forced) ? forced : t;
  }
  setTime();
  setInterval(setTime, 60000);

  var css = document.createElement("style");
  css.textContent =
    ":root{--ink:#1f2f2b;--tram:#0e6b4a;--brick:#b04a32;--gold:#f6c445;--paper:#fff;" +
    "--sky:#8ccfee;--sky2:#dcf1f3;--on-sky:#1f2f2b;--path:#cfd5d3;--road:#717d80;--lot:#e3e6df;--grass:#a9cf8e;--glass:#cfe9f2;--dim:none}" +
    "[data-time=morning]{--sky:#a8d3e8;--sky2:#ffe6d6;--path:#d8d3cf;--road:#7d8288;--lot:#ebe5de;--grass:#b5d09a;--glass:#e2eef0;--dim:saturate(.92) brightness(1.02)}" +
    "[data-time=evening]{--sky:#ee8d5a;--sky2:#ffd993;--path:#d9b99c;--road:#7a6468;--lot:#efd3b1;--grass:#b9b866;--glass:#ffe39a;--dim:sepia(.22) saturate(1.15)}" +
    "[data-time=night]{--sky:#101d38;--sky2:#34507a;--on-sky:#f3f6fa;--path:#4b5a70;--road:#28344a;--lot:#3d4c64;--grass:#2f5550;--glass:#ffd877;--dim:brightness(.62) saturate(.85) hue-rotate(8deg)}" +
    ".gbar{position:fixed;inset:0 0 auto 0;height:44px;z-index:200;display:flex;align-items:center;gap:4px;padding:0 6px;background:#0b4a35;overflow-x:auto;font:600 17px Barlow,system-ui,sans-serif}" +
    ".gbar a{flex:none;display:flex;align-items:center;justify-content:center;height:44px;min-width:46px;padding:0 10px;color:#fff;text-decoration:none;white-space:nowrap}" +
    ".gbar a:first-child{margin-right:auto;padding-left:6px}" +
    ".gbar svg{width:25px;height:25px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
    ".gbar .g{opacity:.7}.gbar .g[aria-current]{opacity:1;box-shadow:inset 0 -4px #f6c445}" +
    ".gbar a:focus-visible{outline:3px solid #f6c445;outline-offset:-3px}";
  document.head.appendChild(css);

  var here = document.currentScript && document.currentScript.dataset.game;
  if (!here) return; // the street page draws its own list

  css.textContent +=
    "html{overscroll-behavior:none}body{padding-top:44px!important}" +
    ".controls{position:fixed;z-index:201;top:0;right:4px;height:44px;display:flex;align-items:center;gap:2px}" +
    // 36px to look at, 44px to touch
    ".controls button{position:relative;height:44px;min-width:46px;padding:0 11px;border:solid transparent;border-width:4px 2px;border-radius:12px;background:rgba(255,255,255,.17) padding-box;color:#fff;font:700 16px Barlow,system-ui,sans-serif;white-space:nowrap;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;touch-action:manipulation}" +
    ".controls button:active{background-color:rgba(255,255,255,.35)}.controls button:disabled{opacity:.45}" +
    ".controls button:focus-visible{outline:3px solid #f6c445;outline-offset:-4px}" +
    "body:has(.overlay:not(.hidden):not([hidden])) .controls{opacity:.4;pointer-events:none}" +
    "@media (min-width:700px){.controls{right:auto;left:50%;transform:translateX(-50%)}}" +
    "@media (max-width:699px){body:has(.controls) .gbar .g{display:none}}" +
    ".turn{display:none}@media (orientation:landscape) and (max-height:430px){.turn{position:fixed;inset:0;z-index:400;display:flex;align-items:center;justify-content:center;padding:24px;background:#0b4a35;color:#fff;font:700 22px/1.3 Barlow,system-ui,sans-serif;text-align:center}}";
  var bar = document.createElement("nav");
  bar.className = "gbar";
  bar.setAttribute("aria-label", "Games");
  function link(href) {
    var a = document.createElement("a");
    a.href = href + (forced ? "?time=" + encodeURIComponent(forced) : "");
    bar.appendChild(a);
    return a;
  }
  link("../").textContent = "‹ Alice's Street";
  window.GAMES.forEach(function (g) {
    var a = link("../" + g.slug + "/");
    a.className = "g";
    a.title = g.name;
    a.setAttribute("aria-label", g.name);
    if (g.icon) a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + g.icon + "</svg>";
    else a.textContent = g.name[0];
    if (g.slug === here) a.setAttribute("aria-current", "page");
  });
  document.body.appendChild(bar);
  var turn = document.createElement("div");
  turn.className = "turn";
  turn.textContent = "Turn your phone upright to play.";
  document.body.appendChild(turn);
})();
