// Native dark mode is already requested by background.js. Here we just check the result:
// if the page still renders light, the site has no dark mode, so invert it with CSS.

function bgIsDark() {
  for (const el of [document.body, document.documentElement]) {
    if (!el) continue;
    const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
    if (!m || (m[3] !== undefined && +m[3] === 0)) continue; // transparent, look further up
    const [r, g, b] = m.map(Number);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128;
  }
  // Nothing painted a background: the canvas is dark only if the page opted into a dark color-scheme.
  return getComputedStyle(document.documentElement).colorScheme.includes("dark");
}

// ponytail: luminance of html/body only; pages that paint their background on a wrapper div get misjudged.
const style = document.createElement("style");
style.textContent = `
  html { filter: invert(1) hue-rotate(180deg) !important; background: #fff !important; }
  img, video, picture, canvas, iframe, embed, object, [style*="background-image"] {
    filter: invert(1) hue-rotate(180deg) !important;
  }`;

async function update() {
  const { off = [], active = true } = await browser.storage.local.get(["off", "active"]);
  style.remove(); // our style forces a white bg, so measure without it
  if (active && !off.includes(location.hostname) && !bgIsDark()) document.documentElement.append(style);
}

update();
browser.storage.onChanged.addListener(c => (c.off || c.active) && update());
// Sites with native dark mode repaint when the scheme flips; re-measure then too.
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", update);
