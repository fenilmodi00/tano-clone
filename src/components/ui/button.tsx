import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";
type ButtonMaterial = "surface" | "glass";

type ButtonAppearance = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  material?: ButtonMaterial;
  icon?: boolean;
};

const chevron = (
  <span className="button__icon button__icon--chevron" aria-hidden="true">
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.1"
      viewBox="0 0 8 12"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M1.6 1.4 6.2 6l-4.6 4.6" />
    </svg>
  </span>
);

function ButtonShell({ icon = true, children }: { icon?: boolean; children: ReactNode }) {
  return (
    <>
      <span className="button__glow" aria-hidden="true" />
      <span className="button__edge" aria-hidden="true" />
      <span className="button__fill" aria-hidden="true" />
      <span className="button__label">
        {children}
        {icon ? chevron : null}
      </span>
    </>
  );
}

const appearanceProps = ({
  variant = "primary",
  size = "md",
  material = "surface",
}: ButtonAppearance) => ({
  "data-variant": variant,
  "data-size": size,
  "data-material": material,
});

export type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> &
  ButtonAppearance & {
    href: string;
    label: ReactNode;
    /** Bypass the client router. Used by `global-not-found`, which has no app shell. */
    hard?: boolean;
  };

/** Anchor styled as the source design-system button, routed through next/link. */
export function ButtonLink({
  href,
  label,
  variant,
  size,
  material,
  icon,
  className = "button",
  hard = false,
  ...props
}: ButtonLinkProps) {
  const shell = <ButtonShell icon={icon}>{label}</ButtonShell>;
  const shared = {
    className,
    href,
    ...appearanceProps({ variant, size, material }),
    ...props,
  };

  return hard ? <a {...shared}>{shell}</a> : <Link {...shared}>{shell}</Link>;
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  ButtonAppearance & {
    children: ReactNode;
  };

/** Button counterpart for form submits and client actions. */
export function Button({
  children,
  variant,
  size,
  material,
  icon,
  className = "button",
  ...props
}: ButtonProps) {
  return (
    <button className={className} {...appearanceProps({ variant, size, material })} {...props}>
      <ButtonShell icon={icon}>{children}</ButtonShell>
    </button>
  );
}
