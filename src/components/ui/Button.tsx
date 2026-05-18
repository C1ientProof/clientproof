import Link from "next/link";
import type { Route } from "next";
import type { MouseEventHandler, ReactNode } from "react";
import clsx from "clsx";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

type CommonProps = {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  className?: string;
  children: ReactNode;
};

type ButtonAsButton = CommonProps & {
  href?: undefined;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  "aria-label"?: string;
};

type ButtonAsLink = CommonProps & {
  href: string;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", block = false, className, children } = props;
  const cls = clsx(
    "button",
    `button--${variant}`,
    size === "lg" && "button--lg",
    block && "button--block",
    className,
  );

  if (props.href !== undefined) {
    return (
      <Link href={props.href as Route} className={cls}>
        {children}
      </Link>
    );
  }

  return (
    <button
      className={cls}
      type={props.type ?? "button"}
      disabled={props.disabled}
      onClick={props.onClick}
      aria-label={props["aria-label"]}
    >
      {children}
    </button>
  );
}
