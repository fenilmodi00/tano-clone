import partners from "@/content/pages/partners.json";
import { glyphSvg, wordSvg } from "@/components/layout/logo-svg";

/* The page owns the only visible logo, but the site shell still renders a
   hidden header mark; a distinct gradient id keeps both documents valid. */
const glyph = glyphSvg.replaceAll("glyph-spectrum", "partners-glyph-spectrum");

function CreatorIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      <path d="M18 20a6 6 0 0 0-12 0" />
      <circle cx="12" cy="10" r="4" />
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
}

function BrandIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
      <path d="M2 7h20" />
      <path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.2"
      viewBox="0 0 24 24"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

/**
 * Clone of the partner sign-in chooser captured in docs/research/partners/BRIEF.md (see
 * docs/research/partners/BRIEF.md). The page keeps the source's minimal chrome
 * on the site's light ground; the marketing header, footer and consent banner
 * are hidden by `src/styles/partners.css`.
 */
export function PartnersChooser() {
  const intro = partners.hero.paragraphs[0];

  return (
    <div className="wire-partners" data-rv-skip>
      <span aria-hidden="true" className="pnt-rule" />
      <main className="pnt-main">
        <div className="pnt-mark" role="img" aria-label="Kaplun">
          <span
            aria-hidden="true"
            className="wire-nav-mark-glyph"
            dangerouslySetInnerHTML={{ __html: glyph }}
          />
          <span
            aria-hidden="true"
            className="wire-nav-mark-word"
            dangerouslySetInnerHTML={{ __html: wordSvg }}
          />
        </div>

        <div className="pnt-intro">
          <h1 className="pnt-title">{partners.hero.title}</h1>
          <p className="pnt-sub">{intro}</p>
        </div>

        <div className="pnt-grid">
          {partners.cards.map((card) => (
            <a
              className="pnt-card"
              data-tone={card.tone ?? "light"}
              href={card.href}
              key={card.title}
            >
              <div>
                <div className="pnt-card-top">
                  <span className="pnt-icon" aria-hidden="true">
                    {card.icon === "brand" ? <BrandIcon /> : <CreatorIcon />}
                  </span>
                  <span className="pnt-eyebrow">{card.eyebrow}</span>
                </div>
                <h2 className="pnt-card-title">{card.title}</h2>
                <p className="pnt-card-body">{card.body}</p>
              </div>
              <div className="pnt-card-foot">
                <span>{card.cta}</span>
                <span className="pnt-arrow" aria-hidden="true">
                  <ArrowRightIcon />
                </span>
              </div>
            </a>
          ))}
        </div>
      </main>
    </div>
  );
}
