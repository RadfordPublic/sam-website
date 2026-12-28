/* Alice's purse, her wardrobe and the op shop. Every game shares them through this one file.

   In a game, put this straight after games.js:
     <script src="../alice.js"></script>
   and when a level is won, put this in the card that says so:
     ${window.Alice ? Alice.reward(30) : ""}
   It adds 30 coins to the purse and returns a strip showing Alice, the coins and a way into the shop.
   A button showing Alice appears in the top bar by itself. Always check for window.Alice first,
   so the game still plays if this file doesn't load.

   Coins are earned by playing, or come in the daily parcel (games/postie.js), and are only ever spent on
   dressing up. Nothing here takes real money.
   To add something to the shop, add a line to WEAR below. To take something out, set its price
   to null: it leaves the racks, but anyone who already owns it keeps it. */
(function () {
  "use strict";
  /* ---------- drawing. Alice stands with her feet at 0,0 and her face around 0,-84. ---------- */
  var INK = "#1f2f2b", SKIN = "#ffe1cc", BLONDE = "#f3d27a", uid = 0;
  var P = (d, f, o = "") => `<path d="${d}" fill="${f}" ${o}/>`;
  var L = (d, s, w = 2, o = "") => `<path d="${d}" stroke="${s}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
  var O = (x, y, r, f, o = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
  var E = (x, y, a, b, f, o = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
  var R = (x, y, w, h, f, o = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
  var many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  var pair = f => f(-1) + f(1);
  var BODY = "M-30-15Q-33-63 0-63T30-15Z", CAP = "M-33-84Q-36-120 0-120T33-84Q34-64 22-58H-22Q-34-64-33-84Z";
  var FRINGE = "M-31.500-81Q-36-118.500 0-118.500T31.500-81Q21-100.500 0-100.500T-31.500-81Z";
  var LONG = "M-33-84Q-36-120 0-120T33-84L36-36H-36Z";
  var STRANDS = "M-14-116Q-25-111-28-95M14-116Q25-111 28-95";
  // a pattern kept inside a shape
  var inside = (d, s) => { var id = "al" + ++uid; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
  var bow = (c, more = "") => `<g transform="translate(0 -117) scale(2.700)"><g fill="${c}" stroke="${INK}" stroke-opacity=".45" stroke-width=".8" stroke-linejoin="round"><path d="M0 0C-3-4.500-8-5-9-3.500-10-2-10 2-9 3.500-8 5-3 4.500 0 .5ZM0 0C3-4.500 8-5 9-3.500 10-2 10 2 9 3.500 8 5 3 4.500 0 .5Z"/>${more}<circle r="2.700"/></g></g>`;
  var collar = c => P("M-18-61.500Q0-45 18-61.500L12-63H-12Z", c);
  var daisy = (x, y, r = 3.4) => many(6, i => E(x, y - r, r * .62, r, "#fff", `transform="rotate(${i * 60} ${x} ${y})"`)) + O(x, y, r * .72, "#f6c445");
  var star = (x, y, r, f) => P(`M${x} ${y - r}l${r * .28} ${r * .72} ${r * .72} ${r * .28}-${r * .72} ${r * .28}-${r * .28} ${r * .72}-${r * .28}-${r * .72}-${r * .72}-${r * .28} ${r * .72}-${r * .28}z`, f);
  var heart = (x, y, k, f) => P(`M${x} ${y + 7 * k}C${x - 11 * k} ${y - k} ${x - 6 * k} ${y - 9 * k} ${x} ${y - 3 * k}C${x + 6 * k} ${y - 9 * k} ${x + 11 * k} ${y - k} ${x} ${y + 7 * k}Z`, f);
  var lily = (x, y, c) => `<g transform="translate(${x} ${y})">${many(6, i => `<path d="M0 0Q-5-6 0-14 5-6 0 0" fill="${c}" stroke="#e79ab8" stroke-width=".9" transform="rotate(${i * 60})"/>`)}<circle r="2.500" fill="#f28c28"/></g>`;
  // black clothes need a lighter seam to show up, and white ones an outline
  var BLACK = "#2b2d34", SEAM = "#626875", FOLD = "#3d4049", edge = 'stroke="#c3b9a8" stroke-width="1.400" stroke-linejoin="round"';
  var GOWN = "M-21-56Q-10-47 0-50 10-47 21-56 23-44 20-35 29-14 46 0 0 7-46 0-29-14-20-35-23-44-21-56Z", SLINKY = "M-21-56Q0-45 21-56 24-45 21-36 30-20 29-5H-29Q-30-20-21-36-24-45-21-56Z";
  var BAGGY = "M-36-11Q-42-64 0-64T36-11Q0-6-36-11Z", BAGGY_ARM = "M23-59Q39-57 44-33L47-11Q46-5 39.500-5 34-5 33-10L28-38Z";

  // a pair of shoes, toes pointing out, from `top` down to the ground
  var shoes = (top, c) => pair(s => P(`M${s * 5} ${top}H${s * 19}V-8Q${s * 26}-7 ${s * 25} 0H${s * 5}Z`, c));
  var sole = (s, c) => L(`M${s * 5.500} .5H${s * 24.500}`, c, 2.500);

  // The café's hats, drawn for its customers. Alice can wear them too.
  var HATS = {
    party: `<g transform="rotate(-14 50 14)"><path d="M37 20 L50 -14 L63 20 Z" fill="#ef77bd" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M41.5 9 L58.5 9 M45.5 -1 L54.5 -1" stroke="#fff" stroke-width="3"/><circle cx="50" cy="-15" r="4.5" fill="#f2c51f" stroke="${INK}" stroke-width="2.2"/></g>`,
    santa: `<g><path d="M28 18 Q34 -12 64 -8 Q80 -4 84 10 L76 14 Q72 2 62 2 Q66 10 72 18 Z" fill="#e14b4b" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><rect x="25" y="13" width="52" height="10" rx="5" fill="#fff" stroke="${INK}" stroke-width="2.6"/><circle cx="84" cy="12" r="5.5" fill="#fff" stroke="${INK}" stroke-width="2.4"/></g>`,
    chef: `<g><circle cx="37" cy="0" r="10" fill="#fff" stroke="${INK}" stroke-width="2.6"/><circle cx="63" cy="0" r="10" fill="#fff" stroke="${INK}" stroke-width="2.6"/><circle cx="50" cy="-6" r="12" fill="#fff" stroke="${INK}" stroke-width="2.6"/><rect x="33" y="2" width="34" height="18" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.6"/><path d="M33 8 L67 8" stroke="#e3e8ef" stroke-width="2"/></g>`,
    crown: `<g><path d="M33 20 L31 -2 L41 8 L50 -8 L59 8 L69 -2 L67 20 Z" fill="#f5c518" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="50" cy="12" r="3" fill="#e14b4b" stroke="${INK}" stroke-width="1.6"/><circle cx="40" cy="14" r="2.2" fill="#3f7fdc"/><circle cx="60" cy="14" r="2.2" fill="#3daa4a"/></g>`,
  };
  var cafeHat = id => `<g transform="translate(-68 -131) scale(1.350)">${HATS[id].replace(/ stroke="#1f2f2b"/g, "")}</g>`;

  /* Everything Alice can wear, one list for each part of her. The first item in a list is what she starts with.
     id, name, price, the note on its tag, then its drawing:
       f in front of her, b behind her head, over on top of her clothes, arm a sleeve for each side,
       legs, sleeve and outline colours, bare for a strapless one, big hides a top knot. A line of words on its own is a heading in the shop. */
  var WEAR = {
    outfit: { title: "Outfits", box: "-50 -70 100 78", items: [
      ["blue", "Blue dress", 0, "Alice's own. Goes with everything.", { f: P(BODY, "#3f86e0") + L("M-30-19H30", "#2f6fc4", 2), over: collar("#fff"), sleeve: "#3f86e0" }],
      ["stripes", "Stripy top", 40, "Mary bought it for a trip to Europe. Any day now.", { f: P(BODY, "#fff") + inside(BODY, many(4, i => R(-34, -56 + i * 8.5, 68, 3.6, "#27496d")) + R(-34, -25, 68, 12, "#3f6fae")), legs: "#3f6fae", sleeve: "#fff" }],
      ["mango", "Mango tee", 50, "From Toscanos. Free with forty mangoes.", { f: P(BODY, "#8fd0c5") + inside(BODY, R(-34, -23, 68, 10, "#3f6fae")) + P("M-11-33Q-13-46-1-47 12-47 12-36 11-27 0-27-9-27-11-33Z", "#f59a2c") + P("M-9-34Q-8-43 0-44-3-36-3-29-8-30-9-34Z", "#f6c445") + P("M0-46q3-7 10-5-3 6-10 5z", "#2f7d43"), over: L("M-17-60.500Q0-46 17-60.500", "#5faea2", 3), legs: "#3f6fae", sleeve: "#8fd0c5" }],
      ["overalls", "Overalls", 70, "Kaleb's. Still smells of tractor.", { f: P(BODY, "#f6c445") + inside(BODY, R(-34, -33, 68, 20, "#3f6fae") + R(-15, -47, 30, 18, "#3f6fae") + L("M-13-46-19-62M13-46 19-62", "#3f6fae", 6)) + R(-8, -41, 16, 11, "#355f97", 'rx="2"') + O(-12, -44, 2, "#fff") + O(12, -44, 2, "#fff"), legs: "#3f6fae", sleeve: "#f6c445" }],
      ["apron", "Café apron", 70, "Comes with its own crumbs.", { f: P(BODY, "#0e6b4a") + P("M-14-47H14L20-15H-20Z", "#fff") + L("M-14-46-17-58M14-46 17-58", "#fff", 3.5) + P("M-9-36H9L7-24H-7Z", "#8a4a2a") + P("M-10-36q2-7 10-7t10 7q-3 4-5 0-2 4-5 0-2 4-5 0-2 4-5 0Z", "#f59ac6") + O(0, -44.500, 2.2, "#c8322b"), over: collar("#fff"), sleeve: "#0e6b4a" }],
      ["pyjamas", "Sunday pyjamas", 80, "For playing just one more level.", { f: P(BODY, "#b9a3dc") + [[-19, -28], [-12, -42], [13, -40], [21, -25], [10, -23], [-7, -21]].map(([x, y], i) => i % 2 ? star(x, y, 4, "#fff6cf") : P(`M${x} ${y - 4}a4 4 0 1 0 4 5 4.500 4.500 0 0 1-4-5z`, "#fff6cf")).join("") + L("M0-50V-16", "#9a80c6", 1.500) + O(0, -40, 1.800, "#fff") + O(0, -30, 1.800, "#fff"), over: P("M-17-61.500Q-4-50 0-46 4-50 17-61.500L12-63H-12Z", "#9a80c6"), legs: "#b9a3dc", sleeve: "#b9a3dc" }],
      ["sammy", "Sammy's jumper", 90, "Sammy is not getting this back.", { f: P(BAGGY, "#fffdf8", edge) + L("M-35-16.500Q0-11.500 35-16.500", "#d8cfc0", 1.300) + L(many(11, i => `M${-30 + i * 6} ${-13.500 + 2.600 * (1 - ((i - 5) / 5) ** 2)}v3.400`), "#d8cfc0", 1.100) + L("M-16-25q5 4 11 2M9-30q5 3 11 0", "#e6ded0", 1.500), arm: P(BAGGY_ARM, "#fffdf8", edge) + L("M32.500-13Q39-10 46.500-14", "#d8cfc0", 1.300) + L("M36-10.500v3M39.500-10v3M43-10.500v3", "#d8cfc0", 1.100), over: L("M-18-59Q0-43 18-59", "#c3b9a8", 8) + L("M-18-59Q0-43 18-59", "#f4eee3", 5.400) + L("M-12-57l-1.500 3M-6-54l-1 3.500M0-53v3.500M6-54l1 3.500M12-57l1.500 3", "#d8cfc0", 1.100), sleeve: "#fffdf8", outline: "#c3b9a8", wide: 16 }],
      ["berry", "Strawberry dress", 100, "The seeds were sewn on by hand. By Bev.", { f: P(BODY, "#e2483d") + [[-20, -24], [-10, -30], [0, -24], [10, -30], [20, -24], [-17, -38], [-5, -40], [7, -41], [18, -38]].map(([x, y]) => E(x, y, 1.500, 2.500, "#ffe3a8")).join(""), over: P("M-22-58l3 11 6-6 5 8 8-8 8 8 5-8 6 6 3-11Q0-48-22-58Z", "#3fa652"), sleeve: "#e2483d" }],
      ["denim", "Denim jacket", 110, "Gerald wore it once and was asked for directions.", { f: P(BODY, "#fff5ec") + inside(BODY, P("M-40-70H-8Q-7-40-10-10H-40ZM40-70H8Q7-40 10-10H40Z", "#5f8dc0") + R(-34, -20, 25, 6, "#4a76a8") + R(9, -20, 25, 6, "#4a76a8")) + L("M-25-45H-12M12-45H25M-22-44v7h7v-7M15-44v7h7v-7", "#f0b75a", 1.200) + many(3, i => O(-10.500, -42 + i * 9, 1.300, "#f0b75a")), over: pair(s => P(`M${s * 20}-60L${s * 7}-52 ${s * 13}-43 ${s * 24}-53Z`, "#4a76a8")), sleeve: "#5f8dc0" }],
      ["festive", "Christmas jumper", 110, "Lights up if you believe in it.", { f: P(BODY, "#27496d") + inside(BODY, R(-34, -20, 68, 8, "#c8322b") + many(8, i => P(`M${-32 + i * 9}-20l4.500 5 4.500-5z`, "#fff"))) + P("M0-48-6-39H-3L-9-31H-4L-11-23H11L4-31H9L3-39H6Z", "#3fa652") + star(0, -48, 4.500, "#f6c445") + [[-3, -36, "#f6c445"], [3, -31, "#e2483d"], [-4, -26, "#f59ac6"], [5, -25.500, "#f6c445"]].map(a => O(a[0], a[1], 1.500, a[2])).join("") + [[-22, -45], [21, -42], [-19, -30], [22, -29]].map(([x, y]) => star(x, y, 3, "#fff")).join(""), over: P("M-18-61.500Q0-45 18-61.500L16-55Q0-41-16-55Z", "#c8322b"), sleeve: "#27496d" }],
      ["raincoat", "Isla's rain jacket", 120, "Isla has a newer one. Ask about it. Or don't.", { b: P("M-33-58Q-30-76 0-76T33-58Q26-44 0-44T-33-58Z", "#d95a14"), f: P(BODY, "#ff7a2f") + L("M0-52V-16", "#fff", 2.500) + L("M-25-29H-9M9-29H25", "#d95a14", 3) + inside(BODY, R(-34, -21, 68, 3, "#ffd9bf")), over: P("M-21-60Q0-42 21-60L20-52Q0-36-20-52Z", "#d95a14"), sleeve: "#ff7a2f" }],
      ["tram", "The 72 jumper", 130, "Hand knitted. Runs every 12 minutes, in theory.", { f: P(BODY, "#0e6b4a") + inside(BODY, many(6, i => R(-27 + i * 9.4, -45, 7, 8, "#cfe9f2", 'rx="1"')) + R(-34, -33, 68, 5, "#f6c445") + R(-34, -19, 68, 6, "#0b4a35")) + `<text x="0" y="-20.500" text-anchor="middle" font-size="8" font-weight="700" font-family="Barlow,sans-serif" fill="#fff">72</text>`, over: P("M-18-61.500Q0-45 18-61.500L16-55Q0-41-16-55Z", "#0b4a35"), sleeve: "#0e6b4a" }],
      ["gingham", "Gingham sundress", 150, "It was a tablecloth. Don't tell the café.", { f: P(BODY, "#fff") + inside(BODY, many(6, i => R(-34 + i * 12, -64, 6, 52, "#e0457b", 'opacity=".5"')) + many(5, i => R(-34, -62 + i * 12, 68, 6, "#e0457b", 'opacity=".5"'))) + L("M-22-34Q0-29 22-34", "#e0457b", 3), over: pair(s => P(`M0-52Q${s * 4}-61 ${s * 18}-61 ${s * 17}-49 ${s * 7}-48 ${s * 1}-48 0-52Z`, "#fff")), sleeve: "#ffe1cc" }],
      ["ski", "Retro ski suit", 160, "The ski shop is closed. The outfit isn't.", { f: P(BODY, "#e0457b") + inside(BODY, P("M-40-50 0-34 40-50V-40L0-24-40-40Z", "#f6c445") + P("M-40-40 0-24 40-40V-33L0-17-40-33Z", "#1c7a7c")) + L("M0-52V-16", "#fff", 2.200), over: P("M-20-60Q0-44 20-60L20-53Q0-37-20-53Z", "#1c7a7c"), legs: "#e0457b", sleeve: "#1c7a7c" }],
      ["leopard", "Bev's leopard coat", 180, "Bev has two. You can tell which is the good one.", { f: P(BODY, "#e3b56f") + inside(BODY, [[-24, -26], [-16, -36], [-22, -46], [-9, -26], [-9, -46], [10, -44], [20, -34], [11, -27], [23, -22], [21, -47], [-14, -19], [14, -18]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 47})">${L("M-2.600 1.500Q-3-3 1-2.800M3-.500Q2.500 3-1 2.800", "#4a2f1d", 2)}<circle r="1.200" fill="#b67a35"/></g>`).join("")) + L("M0-50V-16", "#4a2f1d", 1.600) + O(4, -38, 1.800, "#4a2f1d") + O(4, -27, 1.800, "#4a2f1d"), over: P("M-24-59Q-12-46 0-44 12-46 24-59 28-50 18-43 7-37 0-38-7-37-18-43-28-50-24-59Z", "#4a2f1d"), sleeve: "#e3b56f" }],
      "Work blacks",
      ["blacktee", "Black tee and trousers", 60, "Does the job. Hides the coffee.", { f: P(BODY, BLACK) + inside(BODY, R(-34, -23, 68, 3.600, "#8b6a45")) + R(-3.500, -24, 7, 5.600, "#d9dee0", 'rx="1"') + R(9, -46, 10, 10, FOLD, 'rx="1.500"') + L("M9-43.500h10", SEAM, 1.200), over: L("M-17-60.500Q0-46 17-60.500", SEAM, 2.200), legs: BLACK, sleeve: BLACK }],
      ["blackshirt", "Black shirt", 80, "Ironed on one side only. The front.", { f: P(BODY, BLACK) + L("M-3-50V-16M3-50V-16", SEAM, 1) + many(4, i => O(0, -44 + i * 8, 1.300, "#fff5ec")) + L("M-24-44h10v8q-5 3-10 0z", SEAM, 1.200), over: pair(s => P(`M0-52L${s * 17}-61.500 ${s * 20}-54 ${s * 8}-43Z`, FOLD, `stroke="${SEAM}" stroke-width="1" stroke-linejoin="round"`)), sleeve: BLACK }],
      ["blackroll", "Black rollneck", 90, "Makes everything you say sound finished.", { f: P(BODY, BLACK) + inside(BODY, L(many(9, i => `M${-24 + i * 6}-54V-14`), FOLD, 1.600)) + L("M-13-49Q0-32 13-49", "#f6c445", 1.600) + O(0, -39, 2.600, "#f6c445"), over: P("M-17-62Q0-48 17-62L18-54Q0-39-18-54Z", FOLD, `stroke="${SEAM}" stroke-width="1"`), sleeve: BLACK }],
      ["blackdress", "Black work dress", 140, "Desk to dinner. Mostly dinner.", { f: P("M-24-58Q0-66 24-58 27-46 20-37 33-20 34-9 0-4-34-9-33-20-20-37-27-46-24-58Z", BLACK) + L("M-11-34-17-9M0-33V-7M11-34 17-9", SEAM, 1.300) + P("M-20.500-39Q0-34 20.500-39L20-34.500Q0-29.500-20-34.500Z", FOLD) + O(0, -34.500, 2.600, "#f6c445"), over: P("M-19-61Q0-46 19-61L17-56Q0-41-17-56Z", "#fff5ec"), sleeve: BLACK }],
      ["blacksuit", "Black suit", 190, "Shoulders by 1987. Pockets by request.", { f: P(BODY, BLACK) + P("M-11-54H11L0-29Z", "#fff") + P("M-14-56-3-33 0-29-9-34-21-46ZM14-56 3-33 0-29 9-34 21-46Z", FOLD, `stroke="${SEAM}" stroke-width="1" stroke-linejoin="round"`) + L("M0-29V-15M-22-24h9M13-24h9", SEAM, 1.300) + O(0, -25, 1.900, "#f6c445") + P("M-24-34l2-4 2.500 2.500 2.500-3 2 4.500z", "#fff"), legs: BLACK, sleeve: BLACK }],
      "Dressing up",
      ["gown", "Opening night gown", 350, "Margot wore it to Woolies.", { f: "", over: P("M-21-56Q0-46 21-56 25-38 48-2 0 8-48-2-25-38-21-56Z", "#27357a") + P("M-14-32Q-22-14-30 0-8 5-2 3-10-16-14-32ZM12-32Q20-14 26 1 12 4 10 3 14-14 12-32Z", "#34459a") + [[-30, -10], [-20, -24], [-6, -38], [8, -28], [20, -14], [34, -7], [0, -12], [14, -44], [-13, -47], [-10, -4], [16, -2]].map(([x, y], i) => star(x, y, i % 3 ? 2.8 : 4.4, "#ffe9a8")).join("") + L("M-24-35Q0-28 24-35", "#f6c445", 3), sleeve: "#ffe1cc", bare: 1 }],
      ["sequins", "Sequin dress", 380, "Sheds a little. So do disco balls.", { f: L(many(15, i => `M${-28 + i * 4}-5v5.500`), "#c9773f", 1.800), over: inside(SLINKY, P(SLINKY, "#a9552b") + many(9, y => many(12, x => { var cx = -33 + x * 6 + (y % 2) * 3, cy = -55 + y * 6; return O(cx, cy, 3.700, ["#e79a5c", "#f7c79a", "#cf7a42", "#f0b07a", "#ffe3c4", "#dc8a4e"][(x * 7 + y * 4 + x * y) % 6], 'stroke="#a9552b" stroke-width=".8"'); }))) + star(-12, -36, 6, "#fff") + star(13, -20, 7, "#fff") + star(9, -45, 4, "#fff"), sleeve: SKIN, bare: 1 }],
      ["disco", "Disco dress", 450, "You can see it from the MCG.", { f: P(BODY, "#c9b8e8") + inside(BODY, many(63, i => { var x = i % 9, y = i / 9 | 0; return R(-33 + x * 7.400, -62 + y * 7, 6.400, 6, ["#e9ddff", "#a98be0", "#f59ac6", "#d5c6ee", "#ffd1e6", "#8fb8f0", "#fff"][(x * 5 + y * 3 + x * y) % 7]); })) + star(-15, -40, 7, "#fff") + star(17, -24, 6, "#fff"), sleeve: "#a98be0" }],
      ["wedding", "Wedding dress", 500, "Something borrowed. From the op shop.", { f: "", over: P(GOWN, "#fffdf8", edge) + P("M-15-31Q-25-10-32 0-20 4-9 4.500-13-14-9-31ZM15-31Q25-10 32 0 20 4 9 4.500 13-14 9-31Z", "#f3ece0") + inside(GOWN, [[-14, -48], [-7, -44], [0, -46], [7, -44], [14, -48], [-16, -41], [-4, -39], [4, -39], [16, -41]].map(([x, y]) => O(x, y, 1.700, "none", 'stroke="#d8cfc0" stroke-width="1"')).join("") + many(11, i => { var x = -40 + i * 8; return O(x, 4.500 - Math.abs(x) * .11, 4.600, "#fffdf8", 'stroke="#cfc5b5" stroke-width="1.100"') + O(x, 3.500 - Math.abs(x) * .11, 1.300, "#d8cfc0"); })) + L("M-20-35Q0-28 20-35", "#b7d0b0", 3.400) + [[-7, -31.500, 3.200], [7, -31.500, 3.200], [0, -31, 4.200]].map(([x, y, r]) => O(x, y, r, "#f9c9d6", 'stroke="#e59ab2" stroke-width="1"')).join("") + L("M-1.800-31q1.800-3 3.600 0-1 2-2.400.8", "#d97f9c", 1), sleeve: "#fffdf8", outline: "#c3b9a8", bare: 1 }],
    ] },
    head: { title: "Hats and bows", box: "-50 -162 100 80", items: [
      ["bow", "Red bow", 0, "Alice's own. Never knowingly crooked.", { f: bow("#e2483d") }],
      ["bare", "Nothing", 0, "Just hair today.", { f: "" }],
      ["green", "Green bow", 30, "Matches her eyes.", { f: bow("#2f9e58") }],
      ["blackbow", "Black bow", 30, "The red one's serious sister.", { f: bow("#3d4049") }],
      ["spots", "Spotty bow", 40, "Six spots. All accounted for.", { f: bow("#3f86e0", '<g fill="#fff" stroke="none"><circle cx="-7" cy="-1.500" r="1"/><circle cx="-6.500" cy="2" r="1"/><circle cx="-4" cy="0" r="1"/><circle cx="7" cy="-1.500" r="1"/><circle cx="6.500" cy="2" r="1"/><circle cx="4" cy="0" r="1"/></g>') }],
      ["daisies", "Daisy chain", 60, "Picked in Victoria Gardens.", { f: many(7, i => { var a = (-156 + i * 22) * Math.PI / 180; return daisy(+(35 * Math.cos(a)).toFixed(1), +(-84 + 34 * Math.sin(a)).toFixed(1), 4.200); }) }],
      ["beanie", "Bobble hat", 60, "Knitted by Mary while watching flights.", { big: 1, f: O(0, -138, 9, "#fff5ec") + P("M-33-97Q-34-134 0-134T33-97Z", "#1c7a7c") + P("M-32-112Q0-120 32-112L33-103Q0-110-33-103Z", "#f6c445") + R(-36, -104, 72, 13, "#0f5557", 'rx="6"') + L(many(9, i => `M${-28 + i * 7}-101v7`), "#1c7a7c", 2) }],
      ["bucket", "Bucket hat", 60, "Kaleb's. Has been used as a bucket.", { big: 1, f: P("M-28-105-23-133Q0-142 23-133L28-105Q0-113-28-105Z", "#8fb573") + L("M-24-128Q0-136 24-128M-27-112Q0-120 27-112", "#6f9556", 1.600) + P("M-28-108Q0-117 28-108L42-92Q0-107-42-92Z", "#7ba45f") + L("M-36-97Q0-111 36-97", "#a9cb8e", 1.400) }],
      ["beret", "Beret", 70, "John lost it in Paris. Carolyn didn't.", { big: 1, f: `<g transform="rotate(-9 0 -112)">${P("M-37-109Q-40-131 2-131T41-111Q34-101 0-102T-37-109Z", "#c8322b")}${L("M4-131q0-5 4-7", "#8a1d17", 3.500)}${L("M-27-105Q0-111 28-105", "#8a1d17", 3)}</g>` }],
      ["papercrown", "Paper crown", 80, "Belonged to a Hungry Sam. Slight gravy.", { big: 1, f: P("M-29-99-33-131-16-117 0-137 16-117 33-131 29-99Q0-109-29-99Z", "#8250c8") + P("M-29-99-29.800-105Q0-115 29.800-105L29-99Q0-109-29-99Z", "#6a3cae") }],
      ["sunhat", "Sun hat", 90, "Has seen every beach on the Frankston line.", { big: 1, f: P("M-27-104Q-28-138 0-138T27-104Z", "#e8c06f") + P("M-27.500-113Q0-120 27.500-113L27-103H-27Z", "#e2483d") + E(0, -102, 54, 9.500, "#f2d28b") + P("M-27-104Q0-99 27-104Q0-110-27-104Z", "#d3a650") }],
      ["driver", "Driver's cap", 110, "Buses replace hats.", { big: 1, f: P("M-31-103Q-44-132 0-132T31-103Z", "#27496d") + P("M-31-103Q0-111 31-103L32-112Q0-121-32-112Z", INK) + P("M-30-103Q0-111 30-103Q17-91 0-91T-30-103Z", "#16242f") + O(0, -118, 6.500, "#f6c445") + star(0, -118, 5, "#27496d") }],
      ["party", "Party hat", 120, "Comes with a set for the café's regulars.", { big: 1, set: 1, f: cafeHat("party") }],
      ["chef", "Chef's hat", 160, "Comes with a set for the café's regulars.", { big: 1, set: 1, f: cafeHat("chef") }],
      ["santa", "Santa hat", 200, "Comes with a set for the café's regulars.", { big: 1, set: 1, f: cafeHat("santa") }],
      ["veil", "Veil", 200, "Four metres of it. Mind the bowl of noodles.", { b: P("M-27-113Q-50-64-52-2-44 3-35-1-26 4-17 1-9 5 0 1 9 5 17 1 26 4 35-1 44 3 52-2 50-64 27-113 0-128-27-113Z", "#fff", 'fill-opacity=".82" stroke="#cfc5b5" stroke-width="1.300"') + L("M-30-96Q-42-54-42-6M30-96Q42-54 42-6", "#ddd5c8", 1.200), f: L("M-25-107Q0-121 25-107", "#7fae78", 3.400) + daisy(-17, -112, 4.200) + daisy(-6, -115.500, 4.800) + daisy(6, -115.500, 4.800) + daisy(17, -112, 4.200), box: "-66 -134 132 142" }],
      ["tiara", "Tiara", 250, "Real diamonds. Do not google it.", { big: 1, f: P("M-27-104-26-114-17-112-12-124-5-116 0-132 5-116 12-124 17-112 26-114 27-104Q0-117-27-104Z", "#dfe8ec", 'stroke="#8b9ba3" stroke-width="1.400" stroke-linejoin="round"') + O(0, -119, 3.200, "#6fb7e0") + O(-12, -114.500, 2.300, "#f59ac6") + O(12, -114.500, 2.300, "#f59ac6") + O(0, -132, 2, "#fff", 'stroke="#8b9ba3" stroke-width="1"') }],
      ["crown", "Gold crown", 400, "Comes with a set for the café's regulars.", { big: 1, set: 1, f: cafeHat("crown") }],
    ] },
    hair: { title: "Hair", box: "-60 -146 120 118", face: 1, items: [
      ["loose", "Loose", 0, "Exactly as it was.", { b: P(LONG, BLONDE), f: P(FRINGE, BLONDE) + L(STRANDS, "#e2b95a", 1.200) }],
      ["plaits", "Two plaits", 40, "Took four tries and one phone call.", { b: P(CAP, BLONDE), f: P(FRINGE, BLONDE) + L(STRANDS + "M0-118V-101", "#e2b95a", 1.200), over: pair(s => [[31, -62, 8], [35, -52, 7.500], [37, -42, 7]].map(([x, y, r]) => O(s * x, y, r, BLONDE, 'stroke="#e2b95a" stroke-width="1.200"')).join("") + P(`M${s * 34}-35 ${s * 32}-24 ${s * 42}-24 ${s * 40}-35Z`, BLONDE) + R(s * 37 - 4.500, -37, 9, 4, "#e2483d", 'rx="2"')) }],
      ["pony", "High ponytail", 50, "Means business.", { b: P("M14-110Q34-134 52-112 64-94 53-58 48-50 44-60 46-84 34-92 22-98 14-110Z", BLONDE) + L("M36-114Q52-104 50-70", "#e2b95a", 1.500) + P(CAP, BLONDE) + `<rect x="17" y="-119" width="12" height="7" rx="3" fill="#3f86e0" transform="rotate(38 23 -115)"/>`, f: P(FRINGE, BLONDE) + L(STRANDS, "#e2b95a", 1.200) }],
      ["knot", "Top knot", 60, "Held up by one pencil.", { knot: L("M-22-139 20-119", "#f28c28", 4) + L("M-22-139l-4-2", INK, 3) + O(0, -128, 14, BLONDE) + L("M-8-134Q3-138 9-129M-8-125Q2-131 9-122", "#e2b95a", 1.600), b: P(CAP, BLONDE), f: P(FRINGE, BLONDE) + L(STRANDS, "#e2b95a", 1.200) }],
      ["bob", "Neat bob", 70, "Just a trim, she said.", { b: P("M-33-84Q-36-121 0-121T33-84Q34-70 43-62 36-53 25-55H-25Q-36-53-43-62-34-70-33-84Z", BLONDE) + L("M-36-62q4 1 7-3M36-62q-4 1-7-3", "#e2b95a", 1.400), f: P(FRINGE, BLONDE) + L(STRANDS, "#e2b95a", 1.200) }],
      ["curls", "Big curls", 90, "Slept in the rollers. Worth it.", { b: [[-27, -108], [27, -108], [-12, -117], [12, -117], [-37, -92], [37, -92], [-41, -74], [41, -74], [-39, -57], [39, -57], [-33, -43], [33, -43]].map(([x, y]) => O(x, y, 13.500, BLONDE, 'stroke="#e2b95a" stroke-width="1.200"')).join("") + P(CAP, BLONDE), f: P(FRINGE, BLONDE) + [[-26, -99, 8], [-14, -107, 8.500], [0, -110, 8.500], [14, -107, 8.500], [26, -99, 8]].map(([x, y, r]) => O(x, y, r, BLONDE, 'stroke="#e2b95a" stroke-width="1.200"')).join("") }],
      ["bun", "Low bun with daisies", 110, "Forty pins. Nobody sneeze.", { b: O(33, -68, 14, BLONDE, 'stroke="#e2b95a" stroke-width="1.200"') + L("M27-75Q39-78 43-66M26-66Q34-72 38-60", "#e2b95a", 1.500) + P(CAP, BLONDE), f: P(FRINGE, BLONDE) + L(STRANDS, "#e2b95a", 1.200), over: daisy(30, -84, 4) + daisy(36, -76, 4.400) + daisy(33, -92, 3.200) }],
      ["pink", "Pink ends", 120, "Bev did it over the sink.", { b: P(LONG, BLONDE) + P("M-35-60l6 5 6-6 6 6 5-6H12l5 6 6-6 6 6 6-5L36-36H-36Z", "#f07ab0"), f: P(FRINGE, BLONDE) + L(STRANDS, "#e2b95a", 1.200) }],
    ] },
    face: { title: "Glasses and bits", box: "-34 -110 68 56", face: 1, items: [
      ["none", "Nothing", 0, "Just that face.", { f: "" }],
      ["freckles", "Freckles", 30, "Drawn on. Nobody has noticed.", { f: pair(s => O(s * 15, -75, 1.300, "#c98a5a") + O(s * 20, -77, 1.300, "#c98a5a") + O(s * 24, -74, 1.300, "#c98a5a") + O(s * 18, -71, 1.300, "#c98a5a")) }],
      ["moustache", "A moustache", 40, "The perfect disguise.", { f: P("M0-71Q-7-78-14-72-18-68-23-73-22-62-13-63-5-63 0-68 5-63 13-63 22-62 23-73 18-68 14-72 7-78 0-71Z", "#5b3622") }],
      ["lipstick", "Red lipstick", 40, "Stays on through one lunch.", { f: L("M-9-69q9 7.500 18 0", "#d0243a", 4.800) }],
      ["round", "Round glasses", 50, "Sam's spare pair. Sam is still looking for them.", { f: O(-12, -82.500, 10, "#fff", 'fill-opacity=".2" stroke="#5b2a16" stroke-width="3"') + O(12, -82.500, 10, "#fff", 'fill-opacity=".2" stroke="#5b2a16" stroke-width="3"') + L("M-2-83.500h4", "#5b2a16", 3) }],
      ["drops", "Daisy earrings", 60, "One careful owner, two careful ears.", { f: pair(s => daisy(s * 29.500, -68, 3.800)) }],
      ["cateye", "Cat eye glasses", 60, "For looking over the top of.", { f: pair(s => P(`M${s * 2.500}-88Q${s * 12}-92 ${s * 28}-95 ${s * 25}-74 ${s * 13}-73 ${s * 3}-73 ${s * 2.500}-88Z`, "#fff", `fill-opacity=".15" stroke="${BLACK}" stroke-width="3.200" stroke-linejoin="round"`)) + L("M-3-86Q0-88 3-86", BLACK, 3) }],
      ["pearls", "Pearl earrings", 70, "Carolyn's nana's. Don't tell Carolyn.", { f: pair(s => O(s * 29.500, -73, 2, "#f6c445") + O(s * 29.500, -67, 4.400, "#fffaf0", 'stroke="#c3b9a8" stroke-width="1.200"') + O(s * 29.500 - 1.300, -68.500, 1.200, "#fff")) }],
      ["sunnies", "Sunnies", 70, "Left on the 72. Nobody came back for them.", { f: P("M-24-90H-1.500Q-1-73-12-73T-24-90ZM24-90H1.500Q1-73 12-73T24-90Z", INK) + L("M-26-90H26", INK, 3) + L("M-19-86l-2 6M5-86l-2 6", "#fff", 2, 'opacity=".5"') }],
      ["hearts", "Heart sunnies", 100, "Everything looks lovely through these.", { f: heart(-12, -82, 1.350, "#e0457b") + heart(12, -82, 1.350, "#e0457b") + L("M-3-85Q0-88 3-85", "#e0457b", 3) + L("M-18-86l-1 3M6-86l-1 3", "#fff", 2, 'opacity=".8"') }],
    ] },
    feet: { title: "Shoes", box: "-30 -23 60 28", items: [
      ["black", "Black shoes", 0, "Alice's own. Broken in years ago.", { f: "" }],
      ["wellies", "Red wellies", 40, "Tested in every puddle on Malvern Road.", { f: shoes(-15, "#e2483d") + pair(s => R(s * 12 - 8, -17, 16, 4, "#a8241d", 'rx="1.500"') + sole(s, INK)) }],
      ["sneakers", "White sneakers", 50, "Were white.", { f: shoes(-9, "#fff") + pair(s => L(`M${s * 10}-7l${s * 6} 1M${s * 11}-4l${s * 6} 0`, "#9fb0ad", 1.400) + sole(s, "#3f86e0")) }],
      ["ballet", "Ballet slippers", 60, "Danced in once, by accident.", { f: pair(s => L(`M${s * 12 - 5}-16l10 8M${s * 12 + 5}-16l-10 8`, "#f59ac6", 2.200)) + shoes(-6, "#f59ac6") }],
      ["workboots", "Black work boots", 70, "Safe for kitchens, stages and Tuesdays.", { f: shoes(-17, "#3d4049") + pair(s => L(`M${s * 8}-14h${s * 7}M${s * 9}-10.500h${s * 7}`, "#d9dee0", 1.300) + sole(s, "#e0a94f")) }],
      ["sheepskin", "Sheepskin boots", 80, "Not for outside. Always worn outside.", { f: shoes(-14, "#b9793f") + pair(s => R(s * 12 - 9, -18, 18, 6, "#fff5e6", 'rx="3"') + sole(s, "#7d4f26")) }],
      ["heels", "White heels", 90, "Comfortable for the first eleven minutes.", { f: pair(s => P(`M${s * 5}-9Q${s * 12}-4 ${s * 18}-7 ${s * 27}-3 ${s * 26} 0H${s * 14}L${s * 9}-3 ${s * 8.500} 0H${s * 5.500}Z`, "#fffdf8", edge) + P(`M${s * 15}-6l${s * -4}-3v5zM${s * 15}-6l${s * 4}-3v5z`, "#f3a6c0")) }],
      ["skates", "Roller skates", 140, "No refunds after the hill.", { f: `<g transform="translate(0 -4)">${shoes(-13, "#fff")}${pair(s => L(`M${s * 9}-9h${s * 6}M${s * 10}-5.500h${s * 6}`, "#e0457b", 1.600) + sole(s, "#9ad7bd"))}</g>` + pair(s => O(s * 8, .5, 3.200, "#e0457b") + O(s * 18, .5, 3.200, "#e0457b")) }],
      ["gold", "Gold boots", 200, "For walking into the pub slightly late.", { f: shoes(-18, "#f6c445") + pair(s => L(`M${s * 12 - 2}-15v8`, "#fff6cf", 2.500) + sole(s, "#a87a14")) }],
    ] },
    hand: { title: "To carry", box: "14 -76 60 56", items: [
      ["none", "Nothing", 0, "Hands free.", null],
      ["keys", "John's keys", 30, "Found them.", { f: O(38, -23, 6, "none", 'stroke="#8b9793" stroke-width="2.500"') + L("M36-17 32-5M40-17 44-5M32-5l-4-1M44-5l4-1M33-9l-3-1", "#d9a21f", 3.500), box: "14 -46 48 48" }],
      ["lemon", "One lemon", 40, "You came for one lemon. You did it.", { f: E(39, -43, 10, 8, "#f6d32f", 'transform="rotate(-24 39 -43)"') + P("M47-49l5-4-1 6z", "#e0b81c") + P("M34-51q-1-7 7-8-1 7-7 8z", "#3fa652") }],
      ["coffee", "Flat white", 40, "Extra hot. Handle with sleeve.", { f: P("M29-57h19l-3 22h-13z", "#fff") + P("M30-50h17l-1.300 9H31.300z", "#c98645") + R(27, -61, 23, 5, "#0e6b4a", 'rx="2"') + L("M35-65q-4-4 0-8M43-65q-4-4 0-8", "#fff", 2.500, 'opacity=".8"') }],
      ["paper", "The daily word", 50, "She has done the puzzle. In pen.", { f: `<g transform="rotate(8 42 -46)">${R(24, -64, 34, 32, "#fff")}${R(27, -61, 28, 6, "#d0342c")}${many(12, i => R(27 + i % 4 * 4.500, -52 + (i / 4 | 0) * 5, 3.800, 4.200, i % 5 ? "#dfe5e3" : INK))}${L("M48-50h7M48-46h7M48-42h7", "#8b9793", 1.600)}</g>` }],
      ["froyo", "Fro-yo tub", 60, "Nine toppings. No regrets.", { f: P("M27-54h23l-4 19h-15z", "#e0457b") + P("M26-54q0-7 7-7 0-6 6-8 0 6 5 8 7 1 7 7z", "#fff5e6") + O(33, -57, 2, "#5a5fc0") + O(39, -61, 2, "#e2483d") + O(45, -57, 2, "#3fa652") + L("M46-59 53-73", "#9ad7bd", 3) }],
      ["tote", "Black work bag", 60, "Laptop, charger, emergency biscuit.", { f: L("M30-24Q30-37 38-37T46-24", SEAM, 2.600) + P("M23-26H53L55-2Q39 1 21-2Z", BLACK) + L("M23.500-20H52.500", SEAM, 1.300) + R(35, -23, 6, 6, "#f6c445", 'rx="1.500"'), box: "14 -46 48 48" }],
      ["cake", "Slice of cake", 60, "Cake is lunch.", { f: E(40, -39, 18, 4.500, "#fff", edge) + P("M27-41 28-55 51-58 53-41Z", "#8a4a2a") + P("M27.500-47.500 52.500-49.500V-46L27-44Z", "#fff5ec") + P("M27-53Q38-62 51.500-59L52-54Q48-49 45-54 42-48 38-53 34-49 31-52 28-49 27-53Z", "#f59ac6") + O(40, -61, 3, "#c8322b") }],
      ["book", "Top-shelf book", 80, "Chapter nine. Don't rush it.", { f: `<g transform="rotate(-8 40 -46)">${R(27, -64, 26, 34, "#8a1f3a", 'rx="2"')}${R(50, -62, 3, 30, "#fff")}${R(27, -64, 5, 34, "#6d1530", 'rx="1.500"')}${heart(41, -49, 1.050, "#f3a6c0")}${L("M37-37h9", "#f6c445", 2)}</g>` }],
      ["racquet", "Tennis racquet", 80, "Orrong Park, court two. Still technically booked.", { f: `<g transform="rotate(20 38 -33)">${L("M38-30V-52", "#8a5a2c", 4.500)}${L("M38-54V-59", "#e2483d", 3)}${E(38, -73, 11.500, 14.500, "#fff", 'fill-opacity=".45" stroke="#e2483d" stroke-width="3.200"')}${L("M33-83V-63M38-85V-61M43-83V-63M30-79H46M29-73H47M30-67H46", "#fff", 1)}</g>`, box: "14 -94 60 74" }],
      ["lilies", "Bunch of lilies", 90, "From Bev. Stunnin'.", { f: L("M40-26 32-52M40-26V-56M40-26 50-50", "#3f8f4a", 3) + lily(30, -52, "#fff") + lily(51, -50, "#ffd3e2") + lily(40, -63, "#fff") + P("M29-42H51L43-20H37Z", "#9ad7bd") + L("M36-31h8", "#e0457b", 3) }],
      ["balloon", "Red balloon", 100, "Hold on to it this time.", { b: L("M38-36Q50-70 48-106", "#5d6a66", 1.300) + P("M48-104l-4 5h8z", "#b8332a") + E(48, -122, 15, 18, "#e2483d") + E(42, -129, 3.500, 5.500, "#fff", 'opacity=".55" transform="rotate(20 42 -129)"'), f: "", box: "12 -146 72 128" }],
      ["noodles", "Noodle bowl", 110, "To go. She went.", { f: P("M24-52H60Q58-34 47-34H37Q26-34 24-52Z", "#1c7a7c") + R(22, -55, 40, 5, "#fff5ec", 'rx="2.500"') + L("M27-56q4-7 7 0 4-7 7 0 4-7 7 0 4-7 7 0", "#f7c92f", 3) + L("M50-58 62-80M46-58 55-81", "#8a5a2c", 2.500), box: "14 -86 58 60" }],
      ["bouquet", "White bouquet", 120, "Throw it. Go on.", { f: P("M35-36 41-36 46-12 40-15 36-9Z", "#f3a6c0") + [[26, -46, -60], [54, -46, 60], [30, -62, -30], [51, -62, 30], [40, -68, 0]].map(([x, y, r]) => E(x, y, 3.600, 8, "#7fae78", `transform="rotate(${r} ${x} ${y})"`)).join("") + O(40, -51, 13, "#8fbb86") + [[30, -47], [50, -47], [32, -58], [48, -58], [40, -64], [40, -42], [40, -53]].map(([x, y], i) => O(x, y, 6.200, i % 3 ? "#fffdf8" : "#ffd9e4", `stroke="${i % 3 ? "#c3b9a8" : "#e59ab2"}" stroke-width="1.100"`) + L(`M${x - 3} ${y + .5}q3-5 5.500-.5-.5 4-3.500 2.500-1.500-1.500 .5-2.500`, i % 3 ? "#d3c9b8" : "#e08aa6", 1.100)).join("") }],
      ["umbrella", "Stripy umbrella", 130, "It wasn't raining when she bought it.", { b: L("M38-34 30-146", "#8a5a2c", 3.500) + P("M-22-114Q-16-156 31-158 78-154 84-112 72-122 62-112 52-124 31-113 10-124 0-113-10-122-22-114Z", "#1c4f8c") + P("M31-158Q12-140 0-113 10-124 31-113ZM31-158Q50-140 62-112 72-122 84-112 78-154 31-158Z", "#fff"), f: "", box: "-26 -162 114 146" }],
    ] },
    friend: { title: "Friends", box: "-92 -62 64 68", items: [
      ["none", "Nobody", 0, "Alice walks alone. Bravely.", { f: "" }],
      ["goldfish", "Goldfish", 90, "Forgets every level. Loves them all.", { f: O(-60, -18, 18, "#e3f4f8", 'stroke="#8fb3bf" stroke-width="1.500"') + inside("M-79-22H-41V2H-79Z", O(-60, -18, 16.800, "#a9dbe8")) + E(-60, -35, 11, 2.600, "#f4fbfd", 'stroke="#8fb3bf" stroke-width="1.500"') + P("M-69-14Q-63-22-54-15L-47-21V-8L-54-13Q-63-7-69-14Z", "#ff8a2a") + O(-65, -15.500, 1.200, INK) + O(-69, -24, 1.500, "#fff") + O(-66, -28, 1, "#fff") }],
      ["duckling", "Duckling", 120, "It followed you off the road.", { f: `<g transform="translate(-57 -7) scale(1.700)">${L("M-2 0v4M4 0v4", "#f28c28", 1.800)}${P("M-9-9Q-9 1 3 1 14 1 17-9L10-6Q4-10-1-8V-14Z", "#f6d94a")}${O(-5, -15, 5, "#f6d94a")}${P("M-9-16-15-13.500-9-12.500Z", "#f28c28")}${O(-6, -16, .9, INK)}</g>` }],
      ["magpie", "Magpie", 160, "Friendly until September.", { f: L("M-60-4V-12M-53-4V-12", INK, 2.500) + P("M-78-37Q-77-50-65-50-54-50-54-38L-30-14-42-16Q-52-8-64-11-76-16-73-33Z", "#26282d") + P("M-57-38-36-19Q-48-18-54-22-60-28-57-38Z", "#fff") + P("M-77-42-89-38-76-36Z", "#aeb8b5") + O(-69, -42, 1.900, "#c8322b") }],
      ["possum", "Possum", 180, "Lives in the roof. Pays no rent.", { f: L("M-44-6Q-30-4-31-18-32-30-40-28", "#6f6a72", 7) + P("M-77 0Q-80-22-70-28H-52Q-42-22-45 0Z", "#9a949d") + P("M-69 0Q-70-17-61-18T-53 0Z", "#efe6e0") + pair(s => E(-61 + s * 12, -52, 5.500, 8, "#9a949d", `transform="rotate(${s * 24} ${-61 + s * 12} -52)"`) + E(-61 + s * 12, -51.500, 3, 5.200, "#f3b9c4", `transform="rotate(${s * 24} ${-61 + s * 12} -52)"`)) + P("M-78-40Q-76-54-61-54T-44-40Q-48-28-61-25-74-28-78-40Z", "#9a949d") + P("M-68-33Q-61-40-54-33-56-26-61-25-66-26-68-33Z", "#efe6e0") + pair(s => O(-61 + s * 8, -40, 3.800, INK) + O(-60 + s * 8, -41.300, 1.200, "#fff")) + E(-61, -31.500, 2.500, 1.900, "#e58a9c") + L("M-72-1h5M-55-1h5", "#e58a9c", 3) }],
      ["cat", "The bookshop cat", 200, "Has read them all. Judges no one.", { f: L("M-42-8Q-28-10-32-28", "#e08a3c", 6) + P("M-76 0Q-80-24-68-30L-50-30Q-38-22-41 0Z", "#e08a3c") + P("M-77-46-76-60-67-53H-55L-46-60-45-46Q-43-28-61-28T-77-46Z", "#e08a3c") + O(-67, -43, 2, INK) + O(-55, -43, 2, INK) + P("M-63-39h4l-2 2.500z", "#b8332a") + L("M-61-36q-3 3-5 1M-61-36q3 3 5 1", INK, 1.200) + P("M-73-31Q-61-24-49-31L-50-25Q-61-19-72-25Z", "#e0457b") + L("M-70-9v8M-52-9v8M-72-52l3 4M-50-52l-3 4M-61-54v4", "#b9692a", 2) }],
      ["dog", "Small white dog", 250, "Carolyn said not in front of the dog.", { f: L("M-40-18Q-32-22-34-30", "#fff", 7) + R(-71, -12, 8, 12, "#fff", 'rx="3"') + R(-50, -12, 8, 12, "#fff", 'rx="3"') + [[-66, -16, 9], [-56, -18, 10], [-46, -16, 9]].map(a => O(...a, "#fff")).join("") + [[-74, -44, 8], [-52, -44, 8], [-63, -49, 9], [-68, -36, 9], [-58, -36, 9]].map(a => O(...a, "#fff")).join("") + E(-78, -38, 5, 9, "#e6dccb") + E(-48, -38, 5, 9, "#e6dccb") + O(-68, -41, 2.100, INK) + O(-58, -41, 2.100, INK) + E(-63, -36, 3, 2.300, INK) + P("M-65-32h4.500v3q-2.200 3-4.500 0z", "#f58f8f") + P("M-73-28Q-63-23-53-28L-54-24Q-63-19-72-24Z", "#3f86e0") }],
      ["sam", "A little Sam", 600, "Eats gems. Will follow you home.", { f: `<g transform="translate(-60 0) scale(1.600)">${L("M-4 0v-7M4 0v-7", INK, 4, 'style="stroke-linecap:butt"')}${P("M-9.500-4Q-10.500-18 0-18T9.500-4Z", "#fff")}${L("M0-14v9", "#c9d3d0", 1)}${P("M-10-20Q-13-32 0-33T10-20Z", "#b0481c")}${O(0, -24, 9.500, "#ffdcc6")}${O(-3.700, -25, 1.200, INK)}${O(3.700, -25, 1.200, INK)}${O(-3.700, -25, 3, "none", 'stroke="#5b2a16" stroke-width="1.300"')}${O(3.700, -25, 3, "none", 'stroke="#5b2a16" stroke-width="1.300"')}${L("M-3-19.500q3 2.500 6 0", INK, 1.200)}${P("M-10-28-11.500-39-6-34.500 0-41 6-34.500 11.500-39 10-28Q0-31.500-10-28Z", "#f6c445")}</g>` }],
    ] },
  };
  var SLOTS = Object.keys(WEAR), ITEM = {}, START = {};
  SLOTS.forEach(s => WEAR[s].items.filter(Array.isArray).forEach(([id, name, price, note, art], i) => {
    if (!i) START[s] = id;
    ITEM[s + ":" + id] = { key: s + ":" + id, slot: s, id, name, price, note, art: art || {}, set: !!(art && art.set) };
  }));
  var piece = (w, s) => (ITEM[s + ":" + w[s]] || ITEM[s + ":" + START[s]]).art;

  // Alice in whatever `w` says, as the inside of an svg
  function figure(w, only) {
    w = Object.assign({}, START, w);
    var [o, h, hr, fc, ft, hd, fr] = SLOTS.map(s => piece(w, s)), legs = o.legs || INK, has = w.hand !== "none";
    var head = (hr.knot && !h.big ? hr.knot : "") + (hr.b || "");
    var face = O(0, -84, 30, SKIN) + (hr.f || "") + pair(s => O(s * 12, -82.500, 5.100, "#2f9e58") + O(s * 12, -82.500, 2.400, INK) + O(s * 12 + 1.600, -84.300, 1, "#fff") + O(s * 19.200, -72.600, 5.400, "#f58f8f")) + L("M-9-69q9 7.500 18 0", INK, 3.900) + (fc.f || "");
    if (only === "face") return head + face + (hr.over || "") + (h.f || "");
    var arm = o.arm || "", left = arm && `<g transform="scale(-1 1)">${arm}</g>`, up = "M23-44Q35-46 38-34", w1 = o.wide || 11;
    return (h.b || "") + (fr.f || "") + (hd.b || "") + head + (o.b || "") + `<path d="M-12 0V-21M12 0V-21" stroke="${legs}" stroke-width="12"/>` + (legs === INK ? "" : L("M-15-1h6M9-1h6", INK, 4)) + (ft.f || "") + (o.f || "") + (o.bare ? P("M-22-54Q-20-66 0-66T22-54L18-46H-18Z", SKIN) : "") + left + (has ? "" : arm) + face + (o.over || "") + (hr.over || "") + (h.f || "")
      + (has ? (o.outline ? L(up, o.outline, w1 + 2.800) : "") + L(up, o.sleeve, w1) + (hd.f || "") + O(38, -33, 6.500, SKIN) : "");
  }
  var VIEW = { full: "-92 -164 180 172", face: "-45 -138 90 90" };
  // "fit" closes in on her when she has no friend beside her and nothing big in her hand
  var fit = w => { var l = w.friend && w.friend !== "none" ? 92 : 56, r = /umbrella|balloon|noodles/.test(w.hand) ? 88 : 62; return `${-l} -160 ${l + r} 168`; };
  var picture = (w, view = "full") => `<svg viewBox="${view === "fit" ? fit(w) : VIEW[view]}" preserveAspectRatio="xMidYMax" aria-hidden="true">${figure(w, view)}</svg>`;
  // one thing on its own, for the racks
  function thing(key, hung) {
    var it = ITEM[key], s = WEAR[it.slot], a = it.art, inner;
    if (it.id === "none" || it.id === "bare") return `<svg viewBox="-30 -30 60 60" aria-hidden="true">${O(0, 0, 17, "none", 'stroke="#5b3d7a" stroke-width="3" stroke-dasharray="7 5" opacity=".55"')}</svg>`;
    if (s.face) inner = figure({ [it.slot]: it.id, head: "bare" }, "face");
    else if (it.slot === "outfit") inner = (a.b || "") + (a.legs ? `<path d="M-12 0V-21M12 0V-21" stroke="${a.legs}" stroke-width="12"/>` : "") + a.f + (a.arm ? a.arm + `<g transform="scale(-1 1)">${a.arm}</g>` : "") + (a.over || "");
    else if (it.id === "black") inner = shoes(-12, INK);
    else inner = (a.b || "") + (a.f || "");
    if (hung) inner = L("M0-76V-66M-20-58Q0-72 20-58", "#5d6a66", 2.500) + inner;
    return `<svg viewBox="${hung ? "-50 -76 100 78" : a.box || s.box}" aria-hidden="true">${inner}</svg>`;
  }

  /* Things for the café. The hats up in WEAR marked `set` are sold there, and come with these. */
  var BUNT = {
    classic: ["#0e6b4a", "#ffffff", "#7cc0a0", "#f3a6c0"],
    rainbow: ["#e14b4b", "#f2a231", "#f2c51f", "#3daa4a", "#3f7fdc", "#9a6bd6"],
    sam: ["#d62f3a", "#1a1a1a", "#ff8a2a", "#ffffff"],
    margot: ["#e1546b", "#ffffff", "#f3a6c0", "#9c2a3c"],
    gerald: ["#3f8fe0", "#f3f5f8", "#0e6b4a", "#a9bcd1"],
    bev: ["#f2c51f", "#ef77bd", "#ffffff", "#7a4a2e"],
  };
  var CAFE = {
    cloth: { title: "Tablecloths", items: [["village", "No cloth", 0], ["blue", "Blue gingham", 0], ["pink", "Pink gingham", 80], ["green", "Picnic green", 80], ["polka", "Polka dots", 150], ["diner", "Retro diner", 200], ["lace", "Nana's lace", 300]] },
    bunting: { title: "Bunting", items: [["classic", "Classic", 0], ["rainbow", "Rainbow", 120], ["sam", "Sam's devil", 0, "Sam"], ["margot", "Margot's", 0, "Margot"], ["gerald", "Gerald's", 0, "Gerald"], ["bev", "Bev's", 0, "Bev"]] },
    sign: { title: "Café sign", items: [["classic", "Painted", 0], ["chalk", "Chalkboard", 100], ["gold", "Gold leaf", 220], ["neon", "Neon", 350]] },
    hat: { title: "Hats for the regulars", items: [["none", "No hats", 0], ["party", "Party hats", 120], ["chef", "Chef's hats", 160], ["santa", "Santa hats", 200], ["crown", "Gold crowns", 400]] },
  };
  var FITTINGS = {}, CAFE_START = {}, BOSSES = ["Sam", "Margot", "Gerald", "Bev"];
  Object.keys(CAFE).forEach(s => CAFE[s].items.forEach(([id, name, price, boss], i) => {
    if (!i) CAFE_START[s] = id;
    FITTINGS[s + ":" + id] = { key: s + ":" + id, slot: s, id, name, price, boss, cafe: 1, set: s === "hat" && price > 0,
      note: boss ? `Won by beating ${boss} in the café.` : s === "hat" && price ? "One for each regular, and one for Alice." : "For Alice's Café." };
  }));
  function bunting(id) {
    var cols = BUNT[id] || BUNT.classic, h = '<svg viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q200 14 400 4" fill="none" stroke="#1f2f2b" stroke-width="1.5"/>';
    for (var i = 0; i < 14; i++) {
      var x = i * 400 / 14 + 4, w = 400 / 14 - 8, y = 4 + 10 * (1 - ((x + w / 2 - 200) / 200) ** 2) * .9;
      h += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} L${(x + w).toFixed(1)} ${y.toFixed(1)} L${(x + w / 2).toFixed(1)} ${(y + 16).toFixed(1)} Z" fill="${cols[i % cols.length]}"/>`;
    }
    return h + "</svg>";
  }
  // Margot, who is always first in the queue, to show the regulars' hats on
  var margot = hat => figure({ head: hat === "none" ? "bare" : hat }).replace(/#f3d27a/g, "#5b3622").replace(/#e2b95a/g, "#472a1a").replace(/#3f86e0/g, "#d8455c").replace(/#2f6fc4/g, "#b8324a").replace(/#2f9e58/g, INK);

  /* ---------- what's saved, all on this phone ----------
     cr2_tips, cr2_owned, cr2_equip and cr2_trophy are from when the shop was inside the café. They are still
     the purse and the café's things, so nothing bought or saved before the shop moved is lost.
     alice_own and alice_wear are her wardrobe. alice_backpay is what older levels paid out, once. */
  var memory = {}, blocked = false;
  function get(k, d) {
    if (!blocked) try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) {}
    return k in memory ? memory[k] : d;
  }
  function set(k, v) {
    memory[k] = v;
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { blocked = true; }
  }
  var list = k => { var v = get(k, []); return Array.isArray(v) ? v : []; };
  var dict = k => { var v = get(k, {}); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; };
  var whole = n => Math.max(0, Math.floor(+n) || 0);
  var coins = () => whole(get("cr2_tips", 0));

  // Levels finished before there was one purse are paid for the first time this runs, at ten coins a star.
  if (get("alice_backpay", null) === null) {
    var stars = k => Object.values(dict(k)).reduce((t, n) => t + Math.min(3, whole(n)) * 10, 0);
    var owed = stars("bus2_stars") + stars("sams_stars") + stars("swap_stars") + (get("cr2_tips", null) === null ? stars("cr2_stars") : 0);
    var words = dict("just-between-us-v1").games;
    if (words && typeof words === "object") Object.values(words).forEach(g => { if (g && g.won && !g.due && Array.isArray(g.g)) owed += wordPay(g.g.length); });
    set("cr2_tips", coins() + owed);
    set("alice_backpay", owed);
  }
  function wordPay(guesses) { return 50 + 10 * Math.max(0, 6 - guesses); }

  function owns(it) {
    if (it.boss) return !!dict("cr2_trophy")[BOSSES.indexOf(it.boss)];
    return it.price === 0 || list(it.cafe || it.set ? "cr2_owned" : "alice_own").includes(it.set ? "hat:" + it.id : it.key);
  }
  function worn() {
    var saved = dict("alice_wear"), w = {};
    SLOTS.forEach(s => { var it = ITEM[s + ":" + saved[s]]; w[s] = it && owns(it) ? it.id : START[s]; });
    return w;
  }
  function cafe() {
    var saved = dict("cr2_equip"), e = {};
    Object.keys(CAFE).forEach(s => { e[s] = FITTINGS[s + ":" + saved[s]] ? saved[s] : CAFE_START[s]; });
    return e;
  }
  function put(it) {
    if (it.cafe) set("cr2_equip", Object.assign(dict("cr2_equip"), { [it.slot]: it.id }));
    else set("alice_wear", Object.assign(worn(), { [it.slot]: it.id }));
    changed();
  }
  function keep(it) {
    var where = it.cafe || it.set ? "cr2_owned" : "alice_own";
    set(where, list(where).concat(it.set ? "hat:" + it.id : it.key));
  }
  function buy(it) {
    if (owns(it) || it.price == null || coins() < it.price) return false;
    keep(it);
    set("cr2_tips", coins() - it.price);
    put(it);
    return true;
  }
  function earn(n) { set("cr2_tips", coins() + whole(n)); changed(); }

  // Redraw Alice and the coins wherever they're showing. Pages can listen for "alice" to do more.
  function changed() {
    var w = worn(), n = coins();
    document.querySelectorAll("[data-alice]").forEach(e => { e.innerHTML = e.dataset.alice === "g" ? figure(w) : picture(w, e.dataset.alice); });
    document.querySelectorAll("[data-coins]").forEach(e => { e.textContent = n; });
    document.querySelectorAll("[data-purse]").forEach(e => { e.textContent = purseLine(); });
    document.querySelectorAll(".al-bar").forEach(e => e.setAttribute("aria-label", `Op shop. You have ${n} coins`));
    window.dispatchEvent(new Event("alice"));
  }
  var purseLine = () => coins() ? `You have ${coins()} coins. Alice will try on anything.` : "Every level you win earns coins to spend on dressing Alice.";
  addEventListener("pageshow", e => { if (e.persisted) changed(); });
  addEventListener("storage", changed);

  /* ---------- the post: one parcel a day, by the date on her phone. games/postie.js draws it. ----------
     alice_post is the day the last parcel was opened, how many there have been, and what was in the last one.
     Missing a day loses nothing. The first parcel always has something to wear in it, and so does every
     seventh, which has something dear. In between it's one in three, and coins the rest of the time.
     SAVE_UP never comes by post, so there is always something left to save for. */
  var SAVE_UP = ["outfit:wedding", "friend:sam"], BIG = 7;
  var dayNumber = s => { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s); return m ? Date.UTC(m[1], m[2] - 1, m[3]) / 864e5 : null; };
  function today() { var d = new Date(), two = n => ("0" + n).slice(-2); return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()); }
  function post() {
    var saved = dict("alice_post"), last = dayNumber(saved.day), now = dayNumber(today()), n = whole(saved.n);
    var it = ITEM[saved.key], got = it ? { item: { key: it.key, slot: it.slot, name: it.name, note: it.note } } : { coins: whole(saved.coins) };
    return {
      // Flying west can take the date back a day. Further back than that and the clock was wrong before, so don't make her wait for it.
      waiting: last === null || now > last || last - now > 2,
      opened: n, toBig: BIG - n % BIG, big: n > 0 && n % BIG === 0, got,
    };
  }
  function unpack() {
    if (!post().waiting) return post(); // already opened, perhaps in another tab
    var n = post().opened + 1, big = n % BIG === 0, any = list => list[Math.floor(Math.random() * list.length)];
    var left = Object.values(ITEM).filter(it => it.price > 0 && !owns(it) && !SAVE_UP.includes(it.key));
    var fits = left.filter(it => big ? it.price >= 180 : it.price <= 160), it = null;
    if (big && !fits.length) fits = left;
    if (n === 1 && fits.some(i => i.slot === "outfit")) fits = fits.filter(i => i.slot === "outfit");
    if (fits.length && (big || n === 1 || Math.random() < 1 / 3)) it = any(fits.concat(fits.filter(i => i.slot === "outfit"))); // outfits twice as likely
    var pay = it ? 0 : big ? 250 : any([40, 50, 50, 60, 60, 80, 100]);
    set("alice_post", Object.assign({ day: today(), n }, it ? { key: it.key } : { coins: pay }));
    if (it) { keep(it); changed(); } else earn(pay);
    return post();
  }
  function wear(key) { var it = ITEM[key]; if (it && owns(it)) put(it); }

  /* ---------- in the games ---------- */
  var COIN = '<svg class="al-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#c98a12"/><circle cx="12" cy="11.300" r="10.300" fill="#f6c445"/><path d="M12 11.500C9 7 5 7 4.500 8.500s0 5 .5 6 4 .5 7-3zM12 11.500c3-4.500 7-4.500 7.500-3s0 5-.5 6-4 .5-7-3z" fill="#a86f0a"/></svg>';
  function reward(n) {
    earn(n);
    return `<div class="al-pay"><span data-alice="fit">${picture(worn(), "fit")}</span><span class="al-sum"><b>+${whole(n)} coins</b><span>You have <span data-coins>${coins()}</span></span></span><button type="button" data-alice-shop>Op shop</button></div>`;
  }
  var css = document.createElement("style");
  css.textContent = `
.al-coin{width:1.15em;height:1.15em;flex:none;display:block}
.gbar a:first-child:has(+.al-bar){margin-right:0}
.al-bar{flex:none;display:flex;align-items:center;gap:5px;height:44px;min-width:44px;margin-right:auto;padding:0 4px;border:0;background:none;color:#fff;font:700 16px Barlow,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}
.al-bar>span:first-child{width:36px;height:36px;border-radius:50%;background:#cfe3e6;overflow:hidden}
.al-bar svg{display:block;width:100%;height:100%;stroke:none;stroke-width:1}
.al-bar:focus-visible{outline:3px solid #f6c445;outline-offset:-3px}
@media (max-width:384px),(min-width:700px) and (max-width:899px){.al-bar [data-coins]{display:none}}
@media (max-width:699px){.gbar .al-long{display:none}}
@media (max-width:345px){.gbar .al-street{display:none}}
.al-pay{display:flex;align-items:center;gap:8px;margin:0 0 14px;padding:4px 8px 4px 4px;border-radius:9px;background:#fbe9c3;color:#1f2f2b;text-align:left;font:600 15px/1.2 Barlow,system-ui,sans-serif}
.al-pay>span:first-child{flex:none;width:70px;height:67px}
.al-pay svg{display:block;width:100%;height:100%;animation:al-hop .3s ease-in-out .3s 6 alternate}
.al-sum{flex:1;min-width:0}.al-sum b{display:block;font-size:19px;font-weight:700;}
.al-sum{white-space:nowrap}
.al-pay button{flex:none;min-height:44px;padding:0 12px;border:0;border-radius:9px;background:#5b3d7a;color:#fff;font:700 16px Barlow,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}
.al-pay button:focus-visible{outline:3px solid #1f2f2b;outline-offset:2px}
@keyframes al-hop{to{transform:translateY(-4px)}}
@media (max-height:640px){.al-pay{margin-bottom:10px}.al-pay>span:first-child{width:50px;height:50px}.al-pay button{padding:0 9px}}
@media (max-width:345px){.al-pay{gap:6px}.al-pay>span:first-child{width:46px;height:50px}.al-pay button{padding:0 8px}}
@media (prefers-reduced-motion:reduce){.al-pay svg,.os-hop svg{animation:none!important}}

/* the op shop: a mirror, then racks of things with their price tags hanging off */
.os{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;z-index:390;color:#1f2f2b;background:#e9e0f1;font:500 16px/1.3 Barlow,system-ui,sans-serif;text-align:left;user-select:none;-webkit-user-select:none}
.os[open]{display:grid;grid-template:auto auto auto minmax(0,1fr)/minmax(0,1fr)}
.os *{box-sizing:border-box}
.os button{font:inherit;color:inherit;border:0;cursor:pointer;touch-action:manipulation}
.os button:focus-visible{outline:3px solid #1f2f2b;outline-offset:-3px}
.os svg{display:block}
.os header{display:flex;align-items:center;gap:10px;height:52px;padding:0 8px 0 14px;background:#4a3065;color:#fff}
.os h2{flex:1;margin:0;color:#fff;font:400 26px/1 Shrikhand,Georgia,serif}
.os .purse{display:flex;align-items:center;gap:6px;font-weight:700;font-size:20px;font-variant-numeric:tabular-nums}
.os header button{height:44px;padding:0 14px;border-radius:9px;background:#fff;color:#4a3065;font-weight:700}
.os header button:focus-visible{outline-color:#f6c445;outline-offset:2px}
.room{position:relative;height:clamp(196px,35vh,330px);overflow:hidden;background:#e0a94f}
.room:before{content:"";position:absolute;left:0;right:0;bottom:0;height:24px;background:repeating-linear-gradient(90deg,#a8693a 0 58px,#96592e 58px 60px)}
.mirror{position:absolute;left:0;right:114px;top:0;bottom:0}
.mirror:before{content:"";position:absolute;left:50%;top:12px;bottom:10px;aspect-ratio:.74;transform:translateX(-50%);border:6px solid #7d4f26;border-bottom-width:9px;border-radius:999px 999px 6px 6px;background:linear-gradient(112deg,#cfe3e6 42%,#dfeef0 42.3% 56%,#cfe3e6 56.3%)}
.mirror>span{position:absolute;left:0;right:0;top:0;bottom:12px;transform-origin:50% 100%}
.mirror>span svg{width:100%;height:100%}
.os-hop svg{animation:os-hop .32s ease-out}
@keyframes os-hop{35%{transform:translateY(-9px) scale(.98,1.03)}80%{transform:scale(1.03,.97)}}
.os .usual{position:absolute;left:8px;top:24px;min-height:44px;width:58px;padding:0;border-radius:9px;background:#fff;font-weight:700;font-size:15px;line-height:1.05}
.os .usual[hidden]{display:none}
/* the tag of whatever was tapped last, on a string from the rail */
.rail{position:absolute;left:0;right:0;top:9px;height:5px;background:#7d4f26}
.swing{position:absolute;right:10px;top:12px;width:158px;padding-top:15px;transform-origin:50% 0}
.swing:before{content:"";position:absolute;left:50%;top:0;height:24px;border-left:2px solid #1f2f2b}
.swing>div{position:relative;padding:20px 12px 12px;background:radial-gradient(circle at 50% 11px,#e0a94f 4.500px,#0000 5px),#fbe9c3;clip-path:polygon(20px 0,calc(100% - 20px) 0,100% 20px,100% 100%,0 100%,0 20px)}
.swing b{display:block;font-size:18px;line-height:1.15;font-weight:700}
.swing p{margin:3px 0 9px;font-size:15px;line-height:1.25}
.swing button{width:100%;min-height:44px;padding:4px 6px;border-radius:9px;background:#0e6b4a;color:#fff;font-weight:700;font-size:16px}
.swing button.off{background:#fff;color:#1f2f2b}
.swing strong{display:block;font-weight:700;color:#8a3a1c;line-height:1.2}
.swung{animation:swing .5s ease-out}
@keyframes swing{0%{transform:rotate(5deg)}40%{transform:rotate(-3deg)}75%{transform:rotate(1.500deg)}}
.os nav{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;background:#5b3d7a;padding:0 6px}
.os nav button{flex:none;min-height:46px;padding:0 12px;background:none;color:#fff;font-weight:600;border-bottom:4px solid #0000}
.os nav button[aria-selected=true]{border-color:#f6c445}
.os nav button:focus-visible{outline-color:#f6c445}
.racks{outline:0;overflow-y:auto;overscroll-behavior:contain;padding-bottom:max(20px,env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}
.racks h3{margin:0;padding:14px 14px 0;font-size:17px;font-weight:700}
.shelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(max(98px,24%),1fr))}
.shelf>button{position:relative;display:flex;flex-direction:column;align-items:center;padding:12px 0 10px;background:none}
.shelf .pic{display:block;width:100%;height:88px;padding:0 8px 4px;border-bottom:8px solid #c98645;box-shadow:0 3px 0 #0001}
.shelf .pic svg{width:100%;height:100%}
.shelf .on .pic{background:linear-gradient(#fff0,#fff)}
.rail-side .pic{height:92px;padding:9px 6px 2px;border-bottom:0;box-shadow:none;background:linear-gradient(#8b9793,#8b9793) 0 6px/100% 5px no-repeat}
.rail-side .on .pic{background:linear-gradient(#8b9793,#8b9793) 0 6px/100% 5px no-repeat,linear-gradient(#fff0,#fff)}
.tag{position:relative;margin-top:-3px;min-width:52px;padding:7px 9px 3px;background:#fbe9c3;font-weight:700;font-size:15px;line-height:1.2;clip-path:polygon(8px 0,calc(100% - 8px) 0,100% 8px,100% 100%,0 100%,0 8px)}
.tag .al-coin{display:inline-block;width:14px;height:14px;margin:0 4px -2px 0}
.tag.mine{background:#d5c6ee}.tag.now{background:#4a3065;color:#fff}.tag.shut{background:#d9d3df;font-weight:600}
.shelf .nm{margin-top:4px;padding:0 4px;font-weight:600;font-size:15px;line-height:1.15;text-align:center}
.shelf>button.sel:after{content:"";position:absolute;inset:4px 3px 3px;border:3px solid #5b3d7a;border-radius:9px;pointer-events:none}
/* the café, when it's the café you're shopping for */
.room .bunt{position:absolute;left:0;right:0;top:0;height:26px}.room .bunt svg{width:100%;height:100%}
.sg{display:inline-block;padding:1px 10px 3px;border:2px solid #0000;border-radius:7px;font:400 17px/1.25 Shrikhand,Georgia,serif;white-space:nowrap;background:#0b4a35;color:#fff}
.sg-chalk{background:#2f4a3a;color:#f4f1e8;border-color:#8a5a32}.sg-gold{background:linear-gradient(#ffe48a,#e0a91f);color:#5a3b10;border-color:#7a5410}.sg-neon{background:#1b1430;border-color:#ff5fb8;text-shadow:0 0 6px #ff5fb8,0 0 12px #ff5fb8}
.incafe .mirror:before{display:none}
.room .sg{position:absolute;left:14px;top:30px}
.pic>svg[viewBox^="0 0 400"]{height:32px;margin-top:26px}
.pic .sg{display:flex;align-items:center;justify-content:center;height:40px;margin:16px 0 0;padding:0 4px;font-size:15px}
.pic i{display:block;height:100%;border-radius:4px 4px 0 0}
.c-village{background:linear-gradient(#f0b9a6 48%,#d9a66e 48%,#d9a66e 62%,#edf1ec 62%)}
.c-blue{background:linear-gradient(90deg,rgba(80,130,200,.38) 50%,#0000 50%) 0 0/20px 20px,linear-gradient(rgba(80,130,200,.38) 50%,#0000 50%) 0 0/20px 20px,#fff}
.c-pink{background:linear-gradient(90deg,rgba(235,110,160,.38) 50%,#0000 50%) 0 0/20px 20px,linear-gradient(rgba(235,110,160,.38) 50%,#0000 50%) 0 0/20px 20px,#fff}
.c-green{background:linear-gradient(90deg,rgba(80,165,95,.4) 50%,#0000 50%) 0 0/20px 20px,linear-gradient(rgba(80,165,95,.4) 50%,#0000 50%) 0 0/20px 20px,#fff}
.c-polka{background:radial-gradient(#fff 22%,#0000 24%) 0 0/20px 20px,radial-gradient(#fff 22%,#0000 24%) 10px 10px/20px 20px,#bcd3ee}
.c-diner{background:conic-gradient(#1f2f2b 25%,#fff 0 50%,#1f2f2b 0 75%,#fff 0) 0 0/20px 20px}
.c-lace{background:radial-gradient(circle,#0000 30%,#fff 32% 38%,#0000 40%) 0 0/20px 20px,#e9dcc6}
@media (min-width:700px),(orientation:landscape) and (max-height:480px){
.os[open]{grid-template:auto auto minmax(0,1fr)/minmax(290px,40%) minmax(0,1fr)}
.os header{grid-column:1/-1}.room{grid-row:2/4;height:auto}.shelf{grid-template-columns:repeat(auto-fill,minmax(118px,1fr))}}
@media (min-width:700px) and (min-height:600px){.mirror{right:0;top:180px}.swing{right:50%;width:230px;margin-right:-115px}.room .sg{left:16px;top:40px}}
@media (max-width:350px){.mirror{right:116px}.swing{width:146px;right:5px}.swing>div{padding:18px 9px 9px}.swing p{font-size:14px;margin-bottom:6px}}
@media (prefers-reduced-motion:reduce){.swung{animation:none}}`;
  document.head.appendChild(css);

  // the way in from a game's top bar: Alice's face, and what's in her purse
  var bar = document.querySelector(".gbar");
  if (bar) {
    var back = bar.querySelector("a"), b = document.createElement("button");
    back.setAttribute("aria-label", "Alice's Street");
    back.innerHTML = '‹<span class="al-street">&nbsp;<span class="al-long">Alice\'s </span>Street</span>';
    b.type = "button"; b.className = "al-bar"; b.dataset.aliceShop = "";
    b.innerHTML = `<span data-alice="face"></span><span data-coins></span>`;
    back.after(b);
    changed();
  }

  /* ---------- the shop itself ---------- */
  var box, tab = "outfit", trying = {}, picked = null, bought = null, hello = true, opener;
  var TABS = SLOTS.map(s => [s, WEAR[s].title]).concat([["cafe", "The café"]]);
  var find = key => ITEM[key] || FITTINGS[key];
  var isOn = it => (it.cafe ? cafe() : worn())[it.slot] === it.id;

  function build() {
    box = document.createElement("dialog");
    box.className = "os";
    box.setAttribute("aria-label", "Op shop");
    box.innerHTML = `<header><h2>Op Shop</h2><span class="purse">${COIN}<span data-coins></span></span><button type="button" data-do="close">Done</button></header>
<div class="room"></div><nav role="tablist" aria-label="Departments">${TABS.map(([s, t]) => `<button type="button" role="tab" data-tab="${s}">${t}</button>`).join("")}</nav><div class="racks" tabindex="-1" autofocus></div>`;
    document.body.appendChild(box);
    box.addEventListener("click", tapped);
    box.addEventListener("cancel", e => { e.preventDefault(); close(); });
    // the word puzzle types whatever is pressed anywhere on its page
    box.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Escape") { e.preventDefault(); close(); } });
  }
  function shelf(items) {
    return `<div class="shelf ${tab === "outfit" ? "rail-side" : ""}">${items.filter(it => it.price != null || owns(it)).map(it => {
      var mine = owns(it), on = isOn(it), a = it.slot;
      var pic = !it.cafe ? thing(it.key, a === "outfit") : a === "cloth" ? `<i class="c-${it.id}"></i>` : a === "bunting" ? bunting(it.id) : a === "sign" ? `<span class="sg sg-${it.id}">Alice's</span>`
        : `<svg viewBox="-50 -166 100 116" aria-hidden="true">${margot(it.id)}</svg>`;
      var tag = on ? ["now", it.cafe ? "Up now" : "On"] : mine ? ["mine", "Yours"] : it.boss ? ["shut", `Beat ${it.boss}`] : ["", COIN + it.price];
      return `<button type="button" data-key="${it.key}" class="${on ? "on" : ""} ${picked === it.key ? "sel" : ""}" aria-pressed="${on}"><span class="pic">${pic}</span><span class="tag ${tag[0]}">${tag[1]}</span><span class="nm">${it.name}</span></button>`;
    }).join("")}</div>`;
  }
  function racks() {
    var r = box.querySelector(".racks"), at = r.scrollTop, had = box.contains(document.activeElement) && document.activeElement.dataset.key;
    r.innerHTML = tab === "cafe"
      ? Object.keys(CAFE).map(s => `<h3>${CAFE[s].title}</h3>` + shelf(CAFE[s].items.map(i => FITTINGS[s + ":" + i[0]]))).join("")
      : WEAR[tab].items.reduce((g, i) => { if (Array.isArray(i)) g[g.length - 1][1].push(ITEM[tab + ":" + i[0]]); else g.push([i, []]); return g; }, [["", []]]).map(([t, g]) => (t ? `<h3>${t}</h3>` : "") + shelf(g)).join("");
    r.scrollTop = at;
    if (had) { var again = r.querySelector(`[data-key="${had}"]`); if (again) again.focus({ preventScroll: true }); }
    box.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === tab));
  }
  function tagText() {
    var it = picked && find(picked);
    if (!it) {
      var paid = hello && !get("alice_told", false) && whole(get("alice_backpay", 0));
      return `<b>${paid ? `${paid} coins back pay` : "Try things on"}</b><p>${paid ? "For everything you'd already finished. Spend it on Alice." : blocked ? "This browser won't save, so coins last until you leave the page." : tab === "cafe" ? "Whatever goes up here goes up in Alice's Café." : "It costs nothing to look. Win levels in any game to earn coins."}</p>`;
    }
    var mine = owns(it), on = isOn(it), short = it.price - coins(), base = it.cafe ? CAFE_START : START, act;
    if (bought === it.key) act = `<strong>${it.cafe ? "It's up in the café." : "Yours. Looks great."}</strong>`;
    else if (mine) act = on ? (base[it.slot] === it.id ? "" : `<button type="button" class="off" data-do="off">${it.cafe ? "Take it down" : "Take it off"}</button>`) : `<button type="button" data-do="on">${it.cafe ? "Put it up" : "Wear it"}</button>`;
    else if (it.boss) act = `<strong>Beat ${it.boss} in the café to win it.</strong>`;
    else if (short > 0) act = `<strong>${short} more coin${short > 1 ? "s" : ""} to go.</strong>`;
    else act = `<button type="button" data-do="buy">Buy for ${it.price}</button>`;
    return `<b>${it.name}</b><p>${it.note}</p>${act}`;
  }
  function room(hop, swung) {
    var w = Object.assign(worn(), trying.wear), e = Object.assign(cafe(), trying.cafe), inCafe = tab === "cafe";
    var plain = SLOTS.every(s => w[s] === START[s]);
    var r = box.querySelector(".room");
    r.innerHTML = `${inCafe ? `<i class="c-${e.cloth}" style="position:absolute;inset:0 0 24px"></i><span class="bunt">${bunting(e.bunting)}</span><span class="sg sg-${e.sign}">Alice's Café</span>` : '<span class="rail"></span>'}
<div class="mirror"><span class="${hop ? "os-hop" : ""}">${inCafe ? `<svg viewBox="-92 -164 180 172" preserveAspectRatio="xMidYMax" aria-hidden="true"><g transform="translate(-48 0) scale(.86)">${margot(e.hat)}</g><g transform="translate(36 0) scale(.86)">${figure(Object.assign({}, w, { friend: "none" }))}</g></svg>` : picture(w)}</span></div>
<button type="button" class="usual" data-do="usual" ${plain || inCafe ? "hidden" : ""}>Usual look</button>
<div class="swing ${swung ? "swung" : ""}"><div role="status">${tagText()}</div></div>`;
    r.classList.toggle("incafe", inCafe);
  }
  function tapped(ev) {
    var t = ev.target.closest("button");
    if (!t) return;
    var it, d = t.dataset;
    if (d.tab) { tab = d.tab; picked = bought = null; racks(); box.querySelector(".racks").scrollTop = 0; room(); t.scrollIntoView({ inline: "center", block: "nearest" }); return; }
    if (d.key) {
      it = find(d.key);
      var where = it.cafe ? "cafe" : "wear", tried = Object.assign({}, trying[where]);
      picked = it.key; bought = null; hello = false;
      if (tried[it.slot] === it.id) { delete tried[it.slot]; picked = null; } // a second tap puts it back on the rack
      else if (owns(it)) { delete tried[it.slot]; if (!isOn(it)) put(it); }
      else tried[it.slot] = it.id;
      trying[where] = tried;
      racks(); room(true, true);
      return;
    }
    it = picked && find(picked);
    if (d.do === "close") return close();
    if (d.do === "usual") { trying = {}; picked = bought = null; set("alice_wear", Object.assign({}, START)); changed(); racks(); room(true); box.querySelector('[data-do="close"]').focus({ preventScroll: true }); return; }
    if (d.do === "buy") { if (!buy(it)) return; bought = it.key; delete (trying[it.cafe ? "cafe" : "wear"] || {})[it.slot]; }
    if (d.do === "on") put(it);
    if (d.do === "off") { put(find(it.slot + ":" + (it.cafe ? CAFE_START : START)[it.slot])); picked = null; }
    racks(); room(true);
    var next = box.querySelector(".swing button") || box.querySelector(".shelf .sel") || box.querySelector(".racks");
    next.focus({ preventScroll: true });
  }
  var pushed = false;
  function open(dept) {
    if (!box) build();
    if (box.hasAttribute("open")) return;
    if (typeof dept === "string") tab = dept;
    trying = {}; picked = bought = null; hello = true; opener = document.activeElement;
    changed(); racks(); room();
    if (box.showModal) box.showModal(); else box.setAttribute("open", "");
    document.documentElement.style.overflow = "hidden";
    // the phone's back button shuts the shop instead of leaving the game
    try { history.pushState({ opshop: 1 }, ""); pushed = !!(history.state && history.state.opshop); } catch (e) { pushed = false; }
  }
  function shut() {
    if (!box || !box.hasAttribute("open")) return;
    if (whole(get("alice_backpay", 0))) set("alice_told", true);
    if (box.close) box.close(); else box.removeAttribute("open");
    document.documentElement.style.overflow = "";
    if (opener && opener.focus && document.contains(opener)) opener.focus({ preventScroll: true });
  }
  function close() { shut(); if (pushed) { pushed = false; history.back(); } }
  addEventListener("popstate", () => { pushed = false; shut(); });
  document.addEventListener("click", e => { if (e.target.closest("[data-alice-shop]")) { e.preventDefault(); open(); } });

  window.Alice = { coins, reward, wordPay, worn, figure, thing, cafe, bunting, HATS, open, purseLine, picture, post, unpack, wear };
  if (location.hash === "#shop") addEventListener("DOMContentLoaded", () => open());
})();
