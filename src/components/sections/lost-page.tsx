import { ButtonLink } from "@/components/ui/button";
import { HeroGlow } from "@/components/sections/hero-glow";
import { PoseableMark } from "./poseable-mark";

/**
 * Source 404 sheet (`www.tano.ai/<unknown>`). The page is a standalone
 * full-viewport state: no header, footer or spectrum rule (hidden in
 * `styles/lost.css`), one draggable mark and the site's primary destinations.
 */

const WAYS = [
  { href: "/", label: "Home" },
  { href: "/use-cases/drive-revenue", label: "Drive Revenue" },
  { href: "/use-cases/creative-velocity", label: "Creative Velocity" },
  { href: "/case-studies", label: "Case Studies" },
  { href: "/guides", label: "Guides" },
  { href: "/compare", label: "Compare" },
  { href: "/guides#link-cards-gh-muse", label: "Meta Muse" },
  { href: "/news", label: "News" },
  { href: "/for-creators", label: "For Creators" },
  { href: "/talk-to-us", label: "Get started" },
];

export function LostPage() {
  return (
    <main className="wire-lost" data-rv-skip="" id="main">
      <HeroGlow from="bottom" tone="mark" />
      <PoseableMark className="wire-lost-mark" />
      <div className="wire-lost-copy">
        <h1 className="heading-md">404 — this page does not exist.</h1>
      </div>
      <nav aria-label="Pages on this site" className="wire-lost-ways">
        {WAYS.map(({ href, label }) => (
          <ButtonLink
            hard
            href={href}
            icon={false}
            key={href}
            label={label}
            material="surface"
            size="sm"
            variant="secondary"
          />
        ))}
      </nav>
    </main>
  );
}
