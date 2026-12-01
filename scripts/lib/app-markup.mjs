/**
 * Source-markup normalisation for the capture generators.
 *
 * The frozen capture evidence in `docs/research/source/**` keeps the original
 * site's markup: its design-system scope and utilities are spelled with the old
 * brand prefix, and its asset URLs point at the old brand directory. Generated
 * app code must use the shipped vocabulary (`src/styles`, `public/sites`, brand
 * text), so every generator output passes through here.
 *
 * Keep this map in sync with the app's actual identifiers. It is intentionally
 * a plain string transform: generators are dev-only tools and their output is
 * diffed before acceptance.
 */
const CLASS_PREFIX = [
  ["tano-glyph-spectrum", "glyph-spectrum"],
  ["tano-nav-cartwheel", "nav-cartwheel"],
  ["tano-player-theme", "player-theme"],
  ["tano-mobile-menu", "mobile-menu"],
  ["tano-drawer", "drawer"],
  ["tano-consent", "consent"],
  ["hp-pp-label-tano", "hp-pp-label-own"],
  ["data-tano", "data-own"],
  ["--tano-button-", "--button-"],
  ["--tano-rainbow-", "--rainbow-"],
  ["tano-rainbow-", "rainbow-"],
  ["tano-light-ground", "light-ground"],
  ["tano-title-mark", "title-mark"],
  ["tano-button", "button"],
  ["tano-glass", "glass"],
  ["tano-heading-", "heading-"],
  ["tano-body-", "body-"],
  ["tano-display-", "display-"],
];

export function translateMarkup(text) {
  let out = text
    .replaceAll("partners.tano.ai", "partners.kaplun.tech")
    .replaceAll("www.tano.ai", "www.kaplun.tech")
    .replaceAll("tano.ai", "kaplun.tech")
    .replaceAll("www.tano.link/", "go.kaplun.tech/")
    .replaceAll("/sites/tano/", "/sites/kaplun/")
    .replaceAll("tano-clone", "kaplun")
    .replace(/\btano-(\d+)\.(jpg|jpeg|png|webp|mp4|svg|avif)\b/g, "kaplun-$1.$2");

  for (const [from, to] of CLASS_PREFIX) out = out.replaceAll(from, to);

  // Remaining identifier prefixes are dropped, not rebound to the new brand.
  out = out.replace(/\btano-/g, "");

  // Gradient ids restate the page slug as `...<page>replica-N`.
  out = out.replace(/(glyph-spectrum-[a-z0-9-]+?)replica-(\d+)/g, "$1-$2");

  // The token scope class is bare (`class="hp-band tano"`), so it needs a
  // token-aware replace rather than a prefix one.
  out = out.replace(/(class(?:Name)?="[^"]*?)\btano\b/g, "$1ds");
  out = out.replaceAll("TANOCAMPAIGN", "KAPLUNCAMPAIGN");
  out = out.replaceAll("Tano", "Kaplun");
  out = out.replace(/(?<![A-Za-z])tano/g, "kaplun");
  return out;
}
