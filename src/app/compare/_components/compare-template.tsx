import Link from "next/link";
import type { ReactNode } from "react";
import { BandHeading } from "@/components/sections/band-heading";
import { BrandQuoteBand } from "@/components/sections/brand-quote-band";
import { ClosingBand } from "@/components/sections/closing-band";
import { FaqSection } from "@/components/sections/faq-section";
import { StatDefs, StatGroup, StatItem } from "@/components/sections/stat";
import { UseCaseHero } from "@/components/sections/use-case-hero";
import { PageShell } from "@/components/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { wordmarkPath, wordmarkViewBox } from "@/components/layout/logo-svg";
import { JsonLd } from "@/components/seo/json-ld";
import { faqPage, pageGraph } from "@/lib/structured-data";

type Ground = "light" | "dark";

type BlockItem = string | { title: string; body?: string } | { value: string; label: string };

type CompareBlock = {
  type: string;
  html?: string;
  ordered?: boolean;
  items?: ReadonlyArray<BlockItem>;
  head?: ReadonlyArray<string>;
  rows?: ReadonlyArray<ReadonlyArray<string>>;
};

type CompareSection = {
  heading?: string;
  eyebrow?: string;
  variant?: string;
  blocks: ReadonlyArray<CompareBlock>;
};

type CompareContent = {
  route: string;
  hero: {
    title: string;
    paragraphs: ReadonlyArray<string>;
    actions: ReadonlyArray<{ label: string; href: string }>;
  };
  sections: ReadonlyArray<CompareSection>;
  faq?: ReadonlyArray<{ q: string; a: string }>;
  closing?: {
    title: string;
    body: string;
    cta: { label: string; href: string };
  };
};

type ProseRow =
  | { kind: "labelled"; section: number }
  | { kind: "columns"; sections: ReadonlyArray<number>; eyebrow?: boolean }
  | { kind: "text"; section: number; head?: boolean }
  | { kind: "blocks"; section: number };

type PageBlock =
  | {
      kind: "prose";
      id?: string;
      title?: string;
      titleSection?: number;
      ground: Ground;
      rows: ReadonlyArray<ProseRow>;
    }
  | { kind: "comparison"; section: number; ordinal: number; ground: Ground }
  | { kind: "faq"; ground: Ground }
  | { kind: "brands" };

type BrandStrip = {
  ground: Ground;
  accent: string;
  stat: { prefix: string; suffix: string; caption: string };
  media: {
    live: { src: string; alt: string };
    still: { src: string };
    liveMark: string;
    stillMark: string;
  };
  ghosts: readonly [string, string];
  quote: {
    text: string;
    name: string;
    role: string;
    caseStudy: string;
    portrait?: { src: string; alt: string };
    initials?: string;
  };
  tabs: readonly [{ label: string; mark: string }, { label: string; mark: string }];
};

type CompareLayout = {
  faqTabs?: boolean;
  faqIds: ReadonlyArray<string>;
  brands: BrandStrip;
  blocks: ReadonlyArray<PageBlock>;
};

const BRAND_WORDMARK = (
  <svg
    aria-hidden="true"
    className="hp-table-wordmark"
    fill="none"
    overflow="visible"
    viewBox={wordmarkViewBox}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path clipRule="evenodd" d={wordmarkPath} fill="currentColor" fillRule="evenodd" />
  </svg>
);

const LAYOUTS: Record<string, CompareLayout> = {
  "/compare/agentio-vs-kaplun": {
    faqTabs: true,
    faqIds: [
      "faq.compare-agentio-01",
      "faq.compare-agentio-06",
      "faq.compare-agentio-07",
      "faq.compare-agentio-08",
      "faq.compare-agentio-09",
      "faq.compare-agentio-11",
      "faq.compare-agentio-13",
    ],
    brands: {
      ground: "light",
      accent: "#661932",
      stat: { prefix: "+", suffix: "%", caption: "Higher CTR" },
      media: {
        live: {
          src: "/sites/kaplun/extras/c1cd2ee5d91ca6b52ed6360a47d27429ac6a3cdf-1240x1240.jpg",
          alt: "Bloom & Wild letterbox flowers arranged at home",
        },
        still: {
          src: "/sites/kaplun/extras/9599a6222987cf7e9a8ab1a02cf7c1b5a7b97314-1240x1240.jpg",
        },
        liveMark: "/sites/kaplun/images/kaplun-2.png",
        stillMark: "/sites/kaplun/images/kaplun-9.png",
      },
      ghosts: [
        "We were trying to use a traditional affiliate platform to onboard influencers, and I think we got two in a month. […] I think we got like 130 something like that in a month, which is amazing.",
        "Partnering with Kaplun on a hybrid model completely transformed our micro-influencer strategy.",
      ],
      quote: {
        text: "We were trying to use a traditional affiliate platform to onboard influencers, and I think we got two in a month. […] I think we got like 130 something like that in a month, which is amazing.",
        name: "Yasmin MacDonnell",
        role: "Marketing Manager · Bloom & Wild",
        caseStudy: "/case-studies/bloom-and-wild",
        portrait: {
          src: "/sites/kaplun/images/kaplun-30.jpg",
          alt: "Yasmin MacDonnell, Marketing Manager at Bloom & Wild",
        },
      },
      tabs: [
        { label: "Bloom & Wild", mark: "/sites/kaplun/images/kaplun-2.png" },
        { label: "HelloFresh", mark: "/sites/kaplun/images/kaplun-9.png" },
      ],
    },
    blocks: [
      {
        kind: "prose",
        id: "prose-ag-diff",
        title: "How are they different?",
        ground: "light",
        rows: [
          { kind: "labelled", section: 1 },
          { kind: "labelled", section: 2 },
          { kind: "labelled", section: 3 },
        ],
      },
      {
        kind: "prose",
        id: "prose-ag-choose",
        title: "Which should you choose?",
        ground: "dark",
        rows: [{ kind: "columns", sections: [4, 5], eyebrow: true }],
      },
      { kind: "comparison", section: 6, ordinal: 0, ground: "light" },
      { kind: "faq", ground: "dark" },
      { kind: "brands" },
    ],
  },
  "/compare/grin-vs-kaplun": {
    faqIds: [
      "faq.compare-grin-01",
      "faq.compare-grin-06",
      "faq.compare-grin-07",
      "faq.compare-grin-08",
      "faq.compare-grin-09",
      "faq.compare-grin-10",
      "faq.compare-grin-11",
      "faq.compare-grin-12",
      "faq.compare-grin-13",
      "faq.compare-grin-14",
    ],
    brands: {
      ground: "dark",
      accent: "#f2c200",
      stat: { prefix: "", suffix: " / 5", caption: "Top performers in a single month" },
      media: {
        live: {
          src: "/sites/kaplun/extras/2450c8c48710183ec7dedfe886db57bb75b8c583-1240x1240.jpg",
          alt: "A Skin + Me prescription doser, personalised for its subscriber",
        },
        still: {
          src: "/sites/kaplun/extras/4775a71fa05fd8ff0180b0d9e256e7723ef0d8d7-1240x1240.jpg",
        },
        liveMark: "/sites/kaplun/images/kaplun-3.png",
        stillMark: "/sites/kaplun/images/kaplun-8.png",
      },
      ghosts: [
        "AI doesn’t replace the human; it unlocks the human.",
        "Our seeded partnership ads are delivering a 22% cheaper CPA and 34% increased ROAS versus our previous partnership ads and also versus in-house ads, they're much more efficient.",
      ],
      quote: {
        text: "AI doesn’t replace the human; it unlocks the human.",
        name: "Katie McKane",
        role: "Influencer Executive · Skin+Me",
        caseStudy: "/case-studies/skin-and-me",
        portrait: {
          src: "/sites/kaplun/images/kaplun-110.jpg",
          alt: "Katie McKane, Influencer Executive at Skin + Me",
        },
      },
      tabs: [
        { label: "Skin+Me", mark: "/sites/kaplun/images/kaplun-3.png" },
        { label: "Papier", mark: "/sites/kaplun/images/kaplun-8.png" },
      ],
    },
    blocks: [
      {
        kind: "prose",
        id: "prose-gr-p1",
        title: "Two ways to run a creator programme",
        ground: "light",
        rows: [{ kind: "columns", sections: [1, 2], eyebrow: false }],
      },
      {
        kind: "prose",
        id: "prose-gr-p2",
        title: "How are GRIN and Kaplun different?",
        ground: "dark",
        rows: [
          { kind: "text", section: 3, head: true },
          { kind: "text", section: 4, head: true },
          { kind: "text", section: 5, head: true },
          { kind: "text", section: 6, head: true },
        ],
      },
      { kind: "comparison", section: 7, ordinal: 0, ground: "light" },
      {
        kind: "prose",
        id: "prose-gr-p4",
        title: "Which should you choose?",
        ground: "dark",
        rows: [{ kind: "columns", sections: [8, 9], eyebrow: true }],
      },
      { kind: "faq", ground: "light" },
      { kind: "brands" },
    ],
  },
  "/compare/ltk-vs-kaplun": {
    faqIds: [
      "faq.compare-ltk-01",
      "faq.compare-ltk-07",
      "faq.compare-ltk-08",
      "faq.compare-ltk-09",
      "faq.compare-ltk-10",
      "faq.compare-ltk-11",
      "faq.compare-ltk-12",
      "faq.compare-ltk-13",
      "faq.compare-ltk-14",
    ],
    brands: {
      ground: "light",
      accent: "#8a1c2b",
      stat: { prefix: "", suffix: "%", caption: "Lower CPA on seeded Partnership Ads" },
      media: {
        live: {
          src: "/sites/kaplun/extras/4775a71fa05fd8ff0180b0d9e256e7723ef0d8d7-1240x1240.jpg",
          alt: "A hand holding a Papier notebook with a sun on its cover",
        },
        still: {
          src: "/sites/kaplun/extras/c1cd2ee5d91ca6b52ed6360a47d27429ac6a3cdf-1240x1240.jpg",
        },
        liveMark: "/sites/kaplun/images/kaplun-8.png",
        stillMark: "/sites/kaplun/images/kaplun-2.png",
      },
      ghosts: [
        "Our seeded partnership ads are delivering a 22% cheaper CPA and 34% increased ROAS versus our previous partnership ads and also versus in-house ads, they're much more efficient.",
        "We were trying to use a traditional affiliate platform to onboard influencers, and I think we got two in a month. […] I think we got like 130 something like that in a month, which is amazing.",
      ],
      quote: {
        text: "Our seeded partnership ads are delivering a 22% cheaper CPA and 34% increased ROAS versus our previous partnership ads and also versus in-house ads, they're much more efficient.",
        name: "Amirah Hussain",
        role: "Senior Paid Social Manager · Papier",
        caseStudy: "/case-studies/papier",
        initials: "AH",
      },
      tabs: [
        { label: "Papier", mark: "/sites/kaplun/images/kaplun-8.png" },
        { label: "Bloom & Wild", mark: "/sites/kaplun/images/kaplun-2.png" },
      ],
    },
    blocks: [
      {
        kind: "prose",
        id: "prose-lt-p1",
        titleSection: 2,
        ground: "light",
        rows: [
          { kind: "labelled", section: 1 },
          { kind: "blocks", section: 2 },
        ],
      },
      {
        kind: "prose",
        id: "prose-lt-p2",
        title: "Two creator operating models",
        ground: "dark",
        rows: [{ kind: "columns", sections: [3, 4], eyebrow: true }],
      },
      { kind: "comparison", section: 5, ordinal: 0, ground: "light" },
      {
        kind: "prose",
        id: "prose-lt-p4",
        title: "Which should you choose?",
        ground: "dark",
        rows: [{ kind: "columns", sections: [6, 7], eyebrow: true }],
      },
      {
        kind: "prose",
        id: "prose-lt-p5",
        titleSection: 8,
        ground: "light",
        rows: [{ kind: "blocks", section: 8 }],
      },
      { kind: "comparison", section: 9, ordinal: 1, ground: "dark" },
      { kind: "faq", ground: "light" },
      {
        kind: "prose",
        id: "prose-lt-p8",
        titleSection: 11,
        ground: "dark",
        rows: [{ kind: "blocks", section: 11 }],
      },
      { kind: "brands" },
    ],
  },
  "/compare/shopmy-vs-kaplun": {
    faqIds: [
      "faq.compare-shopmy-01",
      "faq.compare-shopmy-06",
      "faq.compare-shopmy-07",
      "faq.compare-shopmy-08",
      "faq.compare-shopmy-09",
      "faq.compare-shopmy-10",
      "faq.compare-shopmy-11",
      "faq.compare-shopmy-12",
      "faq.compare-shopmy-13",
      "faq.compare-shopmy-14",
      "faq.compare-shopmy-15",
      "faq.compare-shopmy-16",
      "faq.compare-shopmy-17",
    ],
    brands: {
      ground: "dark",
      accent: "#f2c200",
      stat: { prefix: "", suffix: " / 5", caption: "Top performers in a single month" },
      media: {
        live: {
          src: "/sites/kaplun/extras/2450c8c48710183ec7dedfe886db57bb75b8c583-1240x1240.jpg",
          alt: "A Skin + Me prescription doser, personalised for its subscriber",
        },
        still: {
          src: "/sites/kaplun/extras/9599a6222987cf7e9a8ab1a02cf7c1b5a7b97314-1240x1240.jpg",
        },
        liveMark: "/sites/kaplun/images/kaplun-3.png",
        stillMark: "/sites/kaplun/images/kaplun-9.png",
      },
      ghosts: [
        "AI doesn’t replace the human; it unlocks the human.",
        "Partnering with Kaplun on a hybrid model completely transformed our micro-influencer strategy.",
      ],
      quote: {
        text: "AI doesn’t replace the human; it unlocks the human.",
        name: "Katie McKane",
        role: "Influencer Executive · Skin+Me",
        caseStudy: "/case-studies/skin-and-me",
        portrait: {
          src: "/sites/kaplun/images/kaplun-110.jpg",
          alt: "Katie McKane, Influencer Executive at Skin + Me",
        },
      },
      tabs: [
        { label: "Skin+Me", mark: "/sites/kaplun/images/kaplun-3.png" },
        { label: "HelloFresh", mark: "/sites/kaplun/images/kaplun-9.png" },
      ],
    },
    blocks: [
      {
        kind: "prose",
        id: "prose-sm-p1",
        titleSection: 3,
        ground: "light",
        rows: [
          { kind: "columns", sections: [1, 2], eyebrow: true },
          { kind: "blocks", section: 3 },
        ],
      },
      {
        kind: "prose",
        id: "prose-sm-p2",
        titleSection: 4,
        ground: "dark",
        rows: [{ kind: "blocks", section: 4 }],
      },
      { kind: "comparison", section: 5, ordinal: 0, ground: "light" },
      {
        kind: "prose",
        id: "prose-sm-p4",
        title: "Which should you choose?",
        ground: "dark",
        rows: [{ kind: "columns", sections: [6, 7], eyebrow: true }],
      },
      {
        kind: "prose",
        id: "prose-sm-p5",
        titleSection: 8,
        ground: "light",
        rows: [{ kind: "blocks", section: 8 }],
      },
      { kind: "faq", ground: "dark" },
      {
        kind: "prose",
        ground: "light",
        rows: [{ kind: "blocks", section: 10 }],
      },
      { kind: "brands" },
    ],
  },
};

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

function stripMarkup(html: string): string {
  return decodeEntities(html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "")).trim();
}

type InlineFrame = {
  tag: "a" | "strong" | null;
  href?: string;
  target?: string;
  rel?: string;
  children: ReactNode[];
};

/** Renders the sanitized inline subset used by the captured prose: links and bold. */
function renderInline(html: string, keyPrefix: string): ReactNode {
  const root: InlineFrame = { tag: null, children: [] };
  const stack: InlineFrame[] = [root];
  const pattern = /<a\b([^>]*)>|<\/a>|<strong>|<\/strong>/g;
  let lastIndex = 0;
  let nodeKey = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(html))) {
    const text = html.slice(lastIndex, match.index);
    if (text) {
      stack[stack.length - 1]?.children.push(decodeEntities(text));
    }
    lastIndex = pattern.lastIndex;
    const token = match[0];

    if (token === "</a>" || token === "</strong>") {
      const frame = stack.pop();
      if (!frame || frame.tag === null) {
        continue;
      }
      const key = `${keyPrefix}-${nodeKey++}`;
      if (frame.tag === "strong") {
        stack[stack.length - 1]?.children.push(<strong key={key}>{frame.children}</strong>);
      } else {
        const href = frame.href ?? "#";
        stack[stack.length - 1]?.children.push(
          href.startsWith("/") ? (
            <Link className="wire-contact-link" href={href} key={key}>
              {frame.children}
            </Link>
          ) : (
            <a
              className="wire-contact-link"
              href={href}
              key={key}
              rel={frame.rel}
              target={frame.target}
            >
              {frame.children}
            </a>
          ),
        );
      }
    } else if (token === "<strong>") {
      stack.push({ tag: "strong", children: [] });
    } else {
      const attributes = match[1] ?? "";
      stack.push({
        tag: "a",
        href: /href="([^"]*)"/.exec(attributes)?.[1] ?? "#",
        target: /target="([^"]*)"/.exec(attributes)?.[1],
        rel: /rel="([^"]*)"/.exec(attributes)?.[1],
        children: [],
      });
    }
  }

  const tail = html.slice(lastIndex);
  if (tail) {
    root.children.push(decodeEntities(tail));
  }
  return root.children;
}

const CASE_STUDY_LINKS = [
  { phrase: "Skin+Me case study", href: "/case-studies/skin-and-me" },
  { phrase: "Bloom & Wild", href: "/case-studies/bloom-and-wild" },
  { phrase: "HelloFresh", href: "/case-studies/hellofresh" },
  { phrase: "Skin+Me", href: "/case-studies/skin-and-me" },
] as const;

/** List copy lost its inline case-study anchors in the JSON capture. */
function renderListItem(item: string, keyPrefix: string): ReactNode {
  let nodes: ReactNode[] = [item];
  let linkKey = 0;

  for (const { phrase, href } of CASE_STUDY_LINKS) {
    const next: ReactNode[] = [];
    for (const node of nodes) {
      if (typeof node !== "string") {
        next.push(node);
        continue;
      }
      const parts = node.split(phrase);
      parts.forEach((part, index) => {
        if (part) {
          next.push(part);
        }
        if (index < parts.length - 1) {
          next.push(
            <Link className="wire-contact-link" href={href} key={`${keyPrefix}-${linkKey++}`}>
              {phrase}
            </Link>,
          );
        }
      });
    }
    nodes = next;
  }

  return nodes;
}

function ProseBlocks({
  blocks,
  keyPrefix,
}: {
  blocks: ReadonlyArray<CompareBlock>;
  keyPrefix: string;
}) {
  return (
    <div className="wire-article-prose">
      {blocks.map((block, index) => {
        if (block.type === "prose") {
          return (
            <p className="body-para-md wire-ink-soft" key={`${keyPrefix}-${index}`}>
              {renderInline(block.html ?? "", `${keyPrefix}-${index}`)}
            </p>
          );
        }
        if (block.type === "list") {
          const items = (block.items ?? []).filter(
            (item): item is string => typeof item === "string",
          );
          const itemNodes = items.map((item, itemIndex) => (
            <li key={`${keyPrefix}-${index}-${itemIndex}`}>
              {renderListItem(item, `${keyPrefix}-${index}-${itemIndex}`)}
            </li>
          ));

          return block.ordered ? (
            <ol
              className="wire-legal-list wire-article-numbered body-para-md wire-ink-soft"
              key={`${keyPrefix}-${index}`}
            >
              {itemNodes}
            </ol>
          ) : (
            <ul
              className="wire-legal-list body-para-md wire-ink-soft"
              key={`${keyPrefix}-${index}`}
            >
              {itemNodes}
            </ul>
          );
        }
        return null;
      })}
    </div>
  );
}

type LabelledColumn = { label: string | null; blocks: ReadonlyArray<CompareBlock> };

function splitLabelled(blocks: ReadonlyArray<CompareBlock>): ReadonlyArray<LabelledColumn> | null {
  const columns: LabelledColumn[] = [];
  let current: { label: string; blocks: CompareBlock[] } | null = null;

  for (const block of blocks) {
    const html = block.html;
    if (block.type === "prose" && html && !html.includes("<")) {
      const label = stripMarkup(html);
      if (label.length > 0 && label.length <= 24 && !/[.!?]/.test(label)) {
        if (current) {
          columns.push(current);
        }
        current = { label, blocks: [] };
        continue;
      }
    }
    if (!current) {
      return null;
    }
    current.blocks.push(block);
  }

  if (current) {
    columns.push(current);
  }

  return columns.length > 1 && columns.every((column) => column.blocks.length > 0) ? columns : null;
}

function sectionAt(page: CompareContent, index: number): CompareSection {
  const section = page.sections[index];
  if (!section) {
    throw new Error(`Missing compare section at index ${index}`);
  }
  return section;
}

function bandTitle(page: CompareContent, block: Extract<PageBlock, { kind: "prose" }>) {
  if (block.title) {
    return block.title;
  }
  if (block.titleSection !== undefined) {
    return sectionAt(page, block.titleSection).heading;
  }
  return undefined;
}

const BRAND_MARKS = {
  bloom: (
    <span
      aria-label="Bloom & Wild"
      className="hp-stat-mark"
      role="img"
      style={{
        maskImage: 'url("/brand-mark/2e92941ac79b8c30ad141495c8265df5930917fd-1400x647.svg")',
        WebkitMaskImage: 'url("/brand-mark/2e92941ac79b8c30ad141495c8265df5930917fd-1400x647.svg")',
        "--mark-optical": "1.107",
        "--mark-aspect": "2.164",
      }}
    />
  ),
  hellofresh: (
    <span
      aria-label="HelloFresh"
      className="hp-stat-mark-frame"
      role="img"
      style={{ "--mark-optical": "0.987", "--mark-aspect": "3.077" }}
    >
      <span
        className="hp-stat-mark"
        data-colour
        data-for="light"
        style={{
          backgroundImage:
            'url("/brand-mark/eb38a51363759ba206612b684fc7d888953a892f-760x247.png")',
        }}
      />
      <span
        className="hp-stat-mark"
        data-colour
        data-for="dark"
        style={{
          backgroundImage:
            'url("/brand-mark/f49bb20d04c6f37f32698eaecdcd1d3704688682-760x247.png")',
        }}
      />
    </span>
  ),
  skinme: (
    <span
      aria-label="Skin + Me"
      className="hp-stat-mark-frame"
      role="img"
      style={{ "--mark-optical": "0.742", "--mark-aspect": "5.447" }}
    >
      <span
        className="hp-stat-mark"
        data-colour
        style={{
          backgroundImage:
            'url("/brand-mark/669e03ced1a3526eec5e27862281f1969cfa8a5d-1400x257.png")',
        }}
      />
    </span>
  ),
};

function statMark(label: string) {
  if (/HelloFresh/.test(label)) {
    return BRAND_MARKS.hellofresh;
  }
  if (/Bloom\s*&\s*Wild/.test(label)) {
    return BRAND_MARKS.bloom;
  }
  if (/Skin\s*\+?\s*Me/.test(label)) {
    return BRAND_MARKS.skinme;
  }
  return null;
}

type CompareStatItem = { value: string; label: string };

function isCompareStatItem(item: BlockItem): item is CompareStatItem {
  return typeof item === "object" && "value" in item && "label" in item;
}

function Hero({ page }: { page: CompareContent }) {
  const { hero } = page;
  const statsSection = page.sections.find((section) => section.variant === "hero-stats");
  const stats = statsSection?.blocks.find((block) => block.type === "stats");
  const statItems = (stats?.items ?? []).filter(isCompareStatItem);
  const colon = hero.title.indexOf(": ");
  const titleParts =
    colon === -1 ? [hero.title] : [hero.title.slice(0, colon + 1), hero.title.slice(colon + 2)];

  return (
    <UseCaseHero
      actions={hero.actions}
      paragraphs={hero.paragraphs}
      proof={
        <>
          <StatDefs />
          {statItems.length ? (
            <StatGroup label={statsSection?.heading ?? ""}>
              {statItems.map((item, index) => (
                <StatItem
                  caption={item.label}
                  delayMs={index * 90}
                  key={`${item.value}-${index}`}
                  value={item.value}
                >
                  {statMark(item.label)}
                </StatItem>
              ))}
            </StatGroup>
          ) : null}
        </>
      }
      titleLines={titleParts}
    />
  );
}

function ProseRowView({
  page,
  row,
  sectionIndex,
}: {
  page: CompareContent;
  row: ProseRow;
  sectionIndex: number;
}) {
  if (row.kind === "labelled") {
    const section = sectionAt(page, row.section);
    const columns = splitLabelled(section.blocks) ?? [{ label: null, blocks: section.blocks }];
    return (
      <div className="hp-prose-row">
        {section.eyebrow || section.heading ? (
          <div className="hp-prose-row-head">
            {section.eyebrow ? (
              <p className="body-mono-sm wire-ink-soft">{section.eyebrow}</p>
            ) : null}
            {section.heading ? <h3 className="heading-md">{section.heading}</h3> : null}
          </div>
        ) : null}
        <div className="hp-prose-columns" data-split>
          {columns.map((column, index) => (
            <div className="hp-prose-column" data-card key={`${sectionIndex}-${index}`}>
              {column.label ? <p className="body-mono-xs wire-ink-soft">{column.label}</p> : null}
              <ProseBlocks blocks={column.blocks} keyPrefix={`${sectionIndex}-${index}`} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (row.kind === "columns") {
    return (
      <div className="hp-prose-row">
        <div className="hp-prose-columns" data-split>
          {row.sections.map((sectionIndexValue, index) => {
            const section = sectionAt(page, sectionIndexValue);
            return (
              <div className="hp-prose-column" data-card key={`${sectionIndexValue}-${index}`}>
                {row.eyebrow && section.eyebrow ? (
                  <p className="body-mono-xs wire-ink-soft">{section.eyebrow}</p>
                ) : null}
                {section.heading ? <h3 className="heading-sm">{section.heading}</h3> : null}
                <ProseBlocks blocks={section.blocks} keyPrefix={`${sectionIndexValue}`} />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const section = sectionAt(page, row.section);
  return (
    <div className="hp-prose-row">
      {row.kind === "text" && row.head && (section.eyebrow || section.heading) ? (
        <div className="hp-prose-row-head">
          {section.eyebrow ? <p className="body-mono-sm wire-ink-soft">{section.eyebrow}</p> : null}
          {section.heading ? <h3 className="heading-md">{section.heading}</h3> : null}
        </div>
      ) : null}
      <div className="hp-prose-columns">
        <div className="hp-prose-column">
          <ProseBlocks blocks={section.blocks} keyPrefix={`${sectionIndex}`} />
        </div>
      </div>
    </div>
  );
}

function ProseBand({
  page,
  block,
}: {
  page: CompareContent;
  block: Extract<PageBlock, { kind: "prose" }>;
}) {
  const title = bandTitle(page, block);
  return (
    <section
      aria-labelledby={title ? block.id : undefined}
      className="hp-band"
      data-ground={block.ground}
      data-ground-dark={block.ground === "dark" ? true : undefined}
      data-padding="xl"
    >
      <div className="hp-container hp-prose">
        {title && block.id ? (
          <BandHeading titleId={block.id}>
            <span className="hp-title-words">{title}</span>
          </BandHeading>
        ) : null}
        <div className="hp-prose-rows">
          {block.rows.map((row, index) => (
            <ProseRowView
              key={`${block.id ?? "prose"}-${index}`}
              page={page}
              row={row}
              sectionIndex={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function ComparisonSection({
  section,
  ordinal,
  ground,
}: {
  section: CompareSection;
  ordinal: number;
  ground: Ground;
}) {
  const table = section.blocks.find((block) => block.type === "table");
  const head = table?.head;
  const rows = table?.rows;
  if (!head || !rows) {
    return null;
  }
  const headingId = ordinal === 0 ? "comparison-title" : `comparison-title-${ordinal + 1}`;
  const caption = `${head[1] ?? "Kaplun"}, Kaplun compared`;

  return (
    <section
      aria-labelledby={headingId}
      className="hp-band"
      data-ground={ground}
      data-ground-dark={ground === "dark" ? true : undefined}
      data-padding="xl"
    >
      <div className="hp-container hp-comparison">
        <BandHeading
          align="start"
          cue
          cueText="Swipe to see how they compare →"
          titleId={headingId}
          actions={<ButtonLink href={"/talk-to-us"} label={"Get started"} />}
        >
          <span className="hp-title-words">{section.heading}</span>
        </BandHeading>
        <div
          className="hp-reveal hp-comparison-card"
          data-rv-skip
          data-shown="false"
          style={{ "--hp-reveal-delay": "60ms" }}
        >
          <div aria-label="Comparison table" className="hp-comparison-scroll" role="region">
            <table className="hp-table">
              <caption className="wire-visually-hidden">{caption}</caption>
              <thead>
                <tr>
                  <th scope="col">
                    <span className="wire-visually-hidden">Attribute</span>
                  </th>
                  <th className="hp-table-head body-md" data-highlight="false" scope="col">
                    {head[1]}
                  </th>
                  <th className="hp-table-head body-md" data-highlight="true" scope="col">
                    <span className="wire-visually-hidden">Kaplun</span>
                    {BRAND_WORDMARK}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIndex) => {
                  const [label, ...cells] = row;
                  return (
                    <tr key={`${headingId}-${rowIndex}`}>
                      <th className="hp-table-label body-md" scope="row">
                        {label}
                      </th>
                      {cells.map((cell, cellIndex) => (
                        <td
                          className="body-md"
                          data-highlight={cellIndex === 0 ? "false" : "true"}
                          key={`${headingId}-${rowIndex}-${cellIndex}`}
                        >
                          <span className="hp-table-answer">
                            <span className="hp-table-cell">{cell}</span>
                          </span>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

function compareClosingLines(title: string): string[] {
  const trimmed = title.trim().replace(/\.$/, "");
  const splitAt = trimmed.lastIndexOf(" your ");
  if (splitAt === -1) return [title];
  return [trimmed.slice(0, splitAt), `${trimmed.slice(splitAt + 1)}.`];
}

/**
 * One compare detail page. Copy comes from each route's JSON; the layout map
 * below supplies only ordering, grounds and the bands the capture did not
 * extract (band headings and the brand quote carousel).
 */
export function CompareTemplate({ page }: { page: CompareContent }) {
  const layout = LAYOUTS[page.route];
  if (!layout) {
    throw new Error(`No compare layout for ${page.route}`);
  }
  const quoteTitle =
    page.sections.find((section) => section.variant === "quote")?.heading ?? "In their words.";
  const faqSection = page.sections.find((section) => section.variant === "faq");
  const faqIntro = faqSection?.blocks.find((block) => block.type === "prose" && block.html);
  const graph = pageGraph({
    route: page.route,
    title: page.hero.title,
    description: page.hero.paragraphs[0] ?? "",
  });
  const faqJsonLd = faqPage(page.faq ?? []);

  return (
    <PageShell>
      <JsonLd data={graph} />
      {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}
      <main id="main">
        <Hero page={page} />
        {layout.blocks.map((block, index) => {
          if (block.kind === "prose") {
            return <ProseBand block={block} key={`prose-${index}`} page={page} />;
          }
          if (block.kind === "comparison") {
            return (
              <ComparisonSection
                ground={block.ground}
                key={`comparison-${index}`}
                ordinal={block.ordinal}
                section={sectionAt(page, block.section)}
              />
            );
          }
          if (block.kind === "faq") {
            return (
              <FaqSection
                ground={block.ground}
                heading={<span className="hp-title-words">{faqSection?.heading}</span>}
                intro={faqIntro?.html ? stripMarkup(faqIntro.html) : undefined}
                key={`faq-${index}`}
                rows={(page.faq ?? []).map((item, rowIndex) => ({
                  id: layout.faqIds[rowIndex] ?? `faq-${rowIndex}`,
                  question: item.q,
                  answer: item.a,
                }))}
                tabs={
                  layout.faqTabs
                    ? [
                        { id: "faq-tab-start", label: "Getting started" },
                        { id: "faq-tab-results", label: "Content and results" },
                      ]
                    : undefined
                }
              />
            );
          }
          const brand = layout.brands;
          return (
            <BrandQuoteBand
              accent={brand.accent}
              ghosts={brand.ghosts}
              ground={brand.ground}
              heading={quoteTitle}
              key={`brands-${index}`}
              media={{
                live: brand.media.live,
                liveMark: brand.media.liveMark,
                still: { alt: "", src: brand.media.still.src },
                stillMark: brand.media.stillMark,
              }}
              quote={brand.quote}
              stat={brand.stat}
              tabs={brand.tabs}
            />
          );
        })}
        {page.closing ? (
          <ClosingBand
            body={page.closing.body}
            cta={page.closing.cta}
            lines={compareClosingLines(page.closing.title)}
          />
        ) : null}
      </main>
    </PageShell>
  );
}
