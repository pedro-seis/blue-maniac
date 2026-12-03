// Blue Maniac — theme.js
// - In-app menu (avatar menu > Blue Maniac): color schemes, cover accent, extreme AMOLED
// - Tags elements Spotify gives no stable hook for (lyrics preview card,
//   verified badge) so user.css can paint them.
(function blueManiac() {
  "use strict";

  const SCHEMES = {
  "royal": {
    "label": "Royal Blue",
    "colors": {
      "subtext": "A9B4D0",
      "highlight": "0A1624",
      "highlight-elevated": "0F2036",
      "card": "080C12",
      "button": "0088F9",
      "button-active": "33A0FF",
      "button-disabled": "223247",
      "tab-active": "0F2036",
      "notification": "0088F9",
      "equalizer": "0088F9",
      "misc": "14283D"
    }
  },
  "electric": {
    "label": "Electric Blue",
    "colors": {
      "subtext": "A3B2E0",
      "highlight": "070C1E",
      "highlight-elevated": "0D1636",
      "card": "05081A",
      "button": "2962FF",
      "button-active": "5C8AFF",
      "button-disabled": "1B2652",
      "tab-active": "0D1636",
      "notification": "2962FF",
      "equalizer": "2962FF",
      "misc": "14214A"
    }
  },
  "ultra": {
    "label": "Ultramarine",
    "colors": {
      "subtext": "A3ABE2",
      "highlight": "070A1F",
      "highlight-elevated": "0D1337",
      "card": "05071A",
      "button": "3A4BFF",
      "button-active": "6C7BFF",
      "button-disabled": "1B2254",
      "tab-active": "0D1337",
      "notification": "3A4BFF",
      "equalizer": "3A4BFF",
      "misc": "141B4C"
    }
  },
  "neon": {
    "label": "Neon Cyan",
    "colors": {
      "subtext": "9ED2DA",
      "highlight": "041A1D",
      "highlight-elevated": "08282D",
      "card": "031012",
      "button": "00E5FF",
      "button-active": "5CF0FF",
      "button-disabled": "0F3A40",
      "tab-active": "08282D",
      "notification": "00E5FF",
      "equalizer": "00E5FF",
      "misc": "0C3239"
    }
  },
  "turquoise": {
    "label": "Turquoise",
    "colors": {
      "subtext": "9FD2C8",
      "highlight": "041815",
      "highlight-elevated": "08261F",
      "card": "030F0D",
      "button": "00D4B8",
      "button-active": "4DE8D2",
      "button-disabled": "0F3A34",
      "tab-active": "08261F",
      "notification": "00D4B8",
      "equalizer": "00D4B8",
      "misc": "0C3129"
    }
  }
};

  const KEYS = {
    scheme: "blue-maniac:scheme",
    extreme: "blue-maniac:extreme",
    dynamic: "blue-maniac:dynamic",
  };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  const root = document.documentElement;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- color helpers ---------- */
  const hexToRgb = (hex) => {
    const h = hex.replace("#", "");
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  };
  const rgbToHex = (rgb) =>
    rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

  function rgbToHsl([r, g, b]) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function hslToRgb(h, s, l) {
    h = (((h % 360) + 360) % 360) / 360;
    if (s === 0) return [l * 255, l * 255, l * 255];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const f = (t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
  }

  function setColor(name, hex) {
    const h = hex.replace("#", "");
    root.style.setProperty("--spice-" + name, "#" + h);
    root.style.setProperty("--spice-rgb-" + name, hexToRgb(h).join(","));
  }

  /* ---------- state ---------- */
  let current = store.get(KEYS.scheme);
  if (!SCHEMES[current]) current = "royal";
  let dynamicOn = store.get(KEYS.dynamic) === "1";
  let extremeOn = store.get(KEYS.extreme) === "1";

  /* ---------- schemes ---------- */
  function applyScheme(key) {
    current = SCHEMES[key] ? key : "royal";
    store.set(KEYS.scheme, current);
    const colors = SCHEMES[current].colors;
    for (const name in colors) setColor(name, colors[name]);
    refreshDynamic();
  }

  /* ---------- cover-driven accent (stays inside the scheme's color family) ---------- */
  let lastKey = null;
  let lastAccent = null;

  function paintAccent({ main, active }) {
    setColor("button", main);
    setColor("button-active", active);
    setColor("notification", main);
    setColor("equalizer", main);
  }

  async function refreshDynamic() {
    if (!dynamicOn) return;
    try {
      const P = window.Spicetify && Spicetify.Player;
      const uri = P && P.data && ((P.data.item && P.data.item.uri) || (P.data.track && P.data.track.uri));
      if (!uri || !Spicetify.colorExtractor) return;

      const key = uri + "|" + current;
      if (key !== lastKey) {
        const c = await Spicetify.colorExtractor(uri);
        const src = c && (c.VIBRANT || c.PROMINENT || c.LIGHT_VIBRANT);
        if (!src) return;
        const [ch, , cl] = rgbToHsl(hexToRgb(src));
        const [bh, bs, bl] = rgbToHsl(hexToRgb(SCHEMES[current].colors.button));
        // hue moves at most ±20°, saturation is fixed
        const h = bh + (ch / 360) * 40 - 20;
        const l = clamp(bl + (cl - 0.5) * 0.15, 0.3, 0.8);
        lastAccent = {
          main: rgbToHex(hslToRgb(h, bs, l)),
          active: rgbToHex(hslToRgb(h, bs, clamp(l + 0.1, 0, 0.9))),
        };
        lastKey = key;
      }
      if (dynamicOn && lastAccent) paintAccent(lastAccent); // may have been toggled off while awaiting
    } catch (e) { /* ignore */ }
  }

  function applyExtreme(on) {
    extremeOn = on;
    store.set(KEYS.extreme, on ? "1" : "0");
    root.toggleAttribute("data-bm-extreme", on);
  }

  // apply immediately to avoid a flash of the default colors
  applyScheme(current);
  applyExtreme(extremeOn);

  /* ---------- avatar menu ---------- */
  async function buildMenu() {
    while (!(window.Spicetify && Spicetify.Menu && Spicetify.Player)) {
      await new Promise((r) => setTimeout(r, 200));
    }
    const keys = Object.keys(SCHEMES);
    const schemeItems = keys.map((key) =>
      new Spicetify.Menu.Item(SCHEMES[key].label, key === current, () => {
        applyScheme(key);
        schemeItems.forEach((it, i) => it.setState(keys[i] === key));
      })
    );

    const dynItem = new Spicetify.Menu.Item("Cover accent", dynamicOn, (self) => {
      dynamicOn = !self.isEnabled;
      self.setState(dynamicOn);
      store.set(KEYS.dynamic, dynamicOn ? "1" : "0");
      applyScheme(current); // restores the base accent, then re-applies cover accent if on
    });

    const extItem = new Spicetify.Menu.Item("Extreme AMOLED (no glow)", extremeOn, (self) => {
      const on = !self.isEnabled;
      self.setState(on);
      applyExtreme(on);
    });

    new Spicetify.Menu.SubMenu("Blue Maniac", [...schemeItems, dynItem, extItem]).register();
    Spicetify.Player.addEventListener("songchange", refreshDynamic);
    refreshDynamic();
  }
  buildMenu();

  /* ---------- element tagging (lyrics preview card, verified badge) ---------- */
  // Titles are matched in a few languages so the theme works on non-English clients.
  const LYRICS_TITLE = /^(lyrics preview|prévia da letra|pré-visualização da letra|vista previa de la letra)$/i;
  const VERIFIED = /verified|verificad/i;
  let lyricsCard = null;

  function paintLyricsCard() {
    if (!document.body) return;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) =>
        LYRICS_TITLE.test((n.nodeValue || "").trim()) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
    });
    let node;
    while ((node = walker.nextNode())) {
      const title = node.parentElement;
      if (!title) continue;
      // climb to the first rounded ancestor (the card)
      let el = title, card = null;
      for (let i = 0; i < 6 && el && el !== document.body; i++) {
        const w = el.getBoundingClientRect().width;
        if (w > 0 && w < 700 && parseFloat(getComputedStyle(el).borderTopLeftRadius) > 0) { card = el; break; }
        el = el.parentElement;
      }
      title.setAttribute("data-bm-title", "");
      if (card) { card.setAttribute("data-bm-lyrics", ""); lyricsCard = card; }
    }
  }

  function tagVerified() {
    document
      .querySelectorAll(
        '[aria-label*="erified" i],[aria-label*="erificad" i],[data-testid*="erified" i],[title*="erified" i],[class*="erifiedBadge"]'
      )
      .forEach((el) => {
        const svg = el.matches("svg") ? el : el.querySelector("svg");
        if (svg && !svg.hasAttribute("data-bm-verified")) svg.setAttribute("data-bm-verified", "");
      });
    document.querySelectorAll("svg > title").forEach((t) => {
      if (VERIFIED.test(t.textContent || "")) t.parentElement.setAttribute("data-bm-verified", "");
    });
  }

  // throttled + idle: at most ~1 scan/second, skipped while the window is hidden
  let pending = false;
  let lastRun = 0;
  function scan() {
    pending = false;
    lastRun = Date.now();
    if (document.hidden) return;
    tagVerified();
    if (!(lyricsCard && lyricsCard.isConnected)) paintLyricsCard(); // skip the full-DOM walk while the card is still there
  }
  function schedule() {
    if (pending) return;
    pending = true;
    const wait = Math.max(400, 1000 - (Date.now() - lastRun));
    setTimeout(() => {
      if ("requestIdleCallback" in window) requestIdleCallback(scan, { timeout: 1500 });
      else scan();
    }, wait);
  }
  function start() {
    // only react to nodes being added (text/progress updates don't trigger a scan)
    new MutationObserver((muts) => {
      for (const m of muts) if (m.addedNodes.length) { schedule(); return; }
    }).observe(document.body, { childList: true, subtree: true });
    schedule();
  }
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
