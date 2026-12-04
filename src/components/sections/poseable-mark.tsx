"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Source `PoseableMark` (`35a3_q6c6ug53.js`, 404 page).
 *
 * Five rounded arms are punched out of a solid block by an SVG mask. Each arm
 * can be dragged around the centre; neighbours keep a 44° gap. A click that
 * does not move spins the whole mark off to the right and back.
 */

const ARMS = [
  "matrix(0.9903 0.1392 -0.1392 0.9903 97.8726 0)",
  "matrix(-0.6947 0.7193 -0.7193 -0.6947 228.7485 184.2988)",
  "matrix(-0.848 -0.5299 0.5299 -0.848 66.8804 235.0205)",
  "matrix(0.2419 0.9703 -0.9703 0.2419 236.751 46.125)",
  "matrix(0.6428 -0.766 0.766 0.6428 0 71.4077)",
];

const ARM_PATH =
  "M34.13 0C45.46 0.18 54.99 0.75 60.85 7.05C66.68 13.32 68.08 25.84 68.25 38.03C68.24 38.43 68.24 114.45 68.23 114.86C67.98 126.71 66.48 139.46 60.85 145.52C54.99 151.82 45.46 153.38 34.13 153.56C22.79 153.38 13.26 151.82 7.4 145.52C1.77 139.46 0.27 126.71 0.02 114.86C0.01 114.45 0.01 38.43 0 38.03C0.17 25.84 1.57 13.32 7.4 7.05C13.26 0.75 22.79 0.18 34.13 0Z";

const VIEWBOX = { width: 253.26, height: 235.02 };
const CENTER = { x: 115, y: 119.3 };

const armCenters = ARMS.map((matrix) => {
  const [a, b, c, d, e, f] = matrix.slice(7, -1).split(" ").map(Number);
  return { x: 34.13 * a + 24 * c + e, y: 34.13 * b + 24 * d + f };
});

const baseAngles = armCenters.map(
  ({ x, y }) => (180 * Math.atan2(y - CENTER.y, x - CENTER.x)) / Math.PI,
);

const armOrder = baseAngles
  .map((angle, arm) => ({ angle, arm }))
  .sort((left, right) => left.angle - right.angle)
  .map(({ arm }) => arm);

/** Signed shortest rotation from `from` to `to`, in degrees. */
function shortestAngle(from: number, to: number): number {
  let delta = to - from;
  while (delta <= -180) delta += 360;
  while (delta > 180) delta -= 360;
  return delta;
}

type Point = { x: number; y: number };
type Drag = { arm: number; from: number; start: number };
type Down = Point & { moved: boolean };

export function PoseableMark({ className }: { className: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const groups = useRef<(SVGGElement | null)[]>([]);
  const rotations = useRef(ARMS.map(() => 0));
  const drag = useRef<Drag | null>(null);
  const down = useRef<Down | null>(null);
  const spinning = useRef(false);

  const applyRotations = useCallback(() => {
    groups.current.forEach((group, index) => {
      group?.setAttribute(
        "transform",
        `rotate(${(rotations.current[index] ?? 0).toFixed(2)} 115 119.3)`,
      );
    });
  }, []);

  useEffect(() => {
    applyRotations();
  }, [applyRotations]);

  const toPoint = (event: React.PointerEvent<SVGSVGElement>): Point | null => {
    const element = svg.current;
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEWBOX.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEWBOX.height,
    };
  };

  const endDrag = (event: React.PointerEvent<SVGSVGElement>) => {
    const start = down.current;
    down.current = null;
    drag.current = null;
    delete event.currentTarget.dataset.holding;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (event.type !== "pointerup" || start === null || start.moved) return;
    const element = svg.current;
    if (element === null || spinning.current) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rotations.current = ARMS.map(() => 0);
      applyRotations();
      return;
    }

    spinning.current = true;
    const distance = window.innerWidth;
    const out = element.animate(
      [
        { transform: "translateX(0) rotate(0deg)" },
        { transform: `translateX(${distance}px) rotate(540deg)` },
      ],
      { duration: 900, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)", fill: "forwards" },
    );
    out.onfinish = () => {
      rotations.current = ARMS.map(() => 0);
      applyRotations();
      const back = element.animate(
        [
          { transform: `translateX(${-distance}px) rotate(-540deg)` },
          { transform: "translateX(0) rotate(0deg)" },
        ],
        { duration: 1100, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", fill: "forwards" },
      );
      back.onfinish = () => {
        back.cancel();
        out.cancel();
        spinning.current = false;
      };
    };
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      onPointerCancel={endDrag}
      onPointerDown={(event) => {
        if (spinning.current) return;
        down.current = { x: event.clientX, y: event.clientY, moved: false };
        event.currentTarget.setPointerCapture(event.pointerId);
        const point = toPoint(event);
        if (point === null) return;

        let nearest = -1;
        let distance = 60;
        armCenters.forEach((center, index) => {
          const angle = ((rotations.current[index] ?? 0) * Math.PI) / 180;
          const localX = center.x - CENTER.x;
          const localY = center.y - CENTER.y;
          const x = CENTER.x + localX * Math.cos(angle) - localY * Math.sin(angle);
          const y = CENTER.y + localX * Math.sin(angle) + localY * Math.cos(angle);
          const armDistance = Math.hypot(x - point.x, y - point.y);
          if (armDistance < distance) {
            distance = armDistance;
            nearest = index;
          }
        });
        if (nearest !== -1) {
          drag.current = {
            arm: nearest,
            from: (180 * Math.atan2(point.y - CENTER.y, point.x - CENTER.x)) / Math.PI,
            start: rotations.current[nearest] ?? 0,
          };
        }
      }}
      onPointerMove={(event) => {
        const start = down.current;
        if (start !== null && !start.moved) {
          if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 5) return;
          start.moved = true;
          if (drag.current !== null) event.currentTarget.dataset.holding = "";
        }
        const active = drag.current;
        if (active === null) return;
        const point = toPoint(event);
        if (point === null) return;

        const target =
          active.start +
          shortestAngle(
            active.from,
            (180 * Math.atan2(point.y - CENTER.y, point.x - CENTER.x)) / Math.PI,
          );
        const order = armOrder.indexOf(active.arm);
        const previous = armOrder[(order - 1 + armOrder.length) % armOrder.length];
        const next = armOrder[(order + 1) % armOrder.length];
        const lowest =
          shortestAngle(
            baseAngles[active.arm],
            baseAngles[previous] + rotations.current[previous],
          ) + 44;
        const highest =
          shortestAngle(baseAngles[active.arm], baseAngles[next] + rotations.current[next]) - 44;
        rotations.current[active.arm] = Math.min(Math.max(target, lowest), highest);
        applyRotations();
      }}
      onPointerUp={endDrag}
      overflow="visible"
      ref={svg}
      viewBox="0 0 253.26 235.02"
    >
      <defs>
        <radialGradient
          cx="0"
          cy="0"
          gradientTransform="matrix(-83.6 -241.7 206.7 -83.0 175.3 216.6)"
          gradientUnits="userSpaceOnUse"
          id="wire-poseable-spectrum"
          r="1"
        >
          <stop offset="0" stopColor="var(--spectrum-cyan, #46b7d1)" />
          <stop offset="0.5" stopColor="var(--spectrum-magenta, #cc6add)" />
          <stop offset="1" stopColor="var(--spectrum-orange, #fb751f)" />
        </radialGradient>
      </defs>
      <mask
        height="475.02"
        id="wire-poseable-arms"
        maskUnits="userSpaceOnUse"
        width="493.26"
        x="-120"
        y="-120"
      >
        {ARMS.map((matrix, index) => (
          <g
            key={matrix}
            ref={(element) => {
              groups.current[index] = element;
            }}
          >
            <path d={ARM_PATH} fill="#fff" transform={matrix} />
          </g>
        ))}
      </mask>
      <rect
        fill="var(--text-primary, #fbf9f5)"
        height="475.02"
        mask="url(#wire-poseable-arms)"
        width="493.26"
        x="-120"
        y="-120"
      />
    </svg>
  );
}
