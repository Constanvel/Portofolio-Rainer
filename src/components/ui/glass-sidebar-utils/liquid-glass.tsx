"use client";

import * as React from "react";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

export interface LiquidGlassProps extends React.ComponentProps<"div"> {
  /** Merge liquid glass styling onto the single child element via Radix Slot. */
  asChild?: boolean;
  /** Clear glass or deeper frosted glass surface. */
  variant?: "clear" | "frosted";
  /** Include drop shadow alongside the specular rim. */
  shadow?: boolean;
  /** Rim highlight intensity hint (px). */
  bezel?: number;
  /** Custom glass background tint (CSS color or var). */
  tint?: string;
}

/**
 * LiquidGlass — frosted translucent surface with specular rim lighting and
 * solid-color fallback for browsers without backdrop-filter.
 */
export function LiquidGlass({
  asChild = false,
  variant = "clear",
  shadow = true,
  bezel,
  tint,
  className,
  style,
  ...props
}: LiquidGlassProps) {
  const Comp = asChild ? Slot.Root : "div";

  const surfaceTint =
    tint ?? (variant === "frosted" ? "var(--glass-tint-frosted)" : "var(--glass-tint)");

  const glassStyle: React.CSSProperties = {
    backgroundColor: surfaceTint,
    boxShadow: shadow ? "var(--glass-rim), var(--glass-shadow)" : "var(--glass-rim)",
    ...(bezel != null ? ({ ["--glass-bezel" as string]: `${bezel}px` } as React.CSSProperties) : {}),
    ...style,
  };

  return (
    <Comp
      data-slot="liquid-glass"
      data-variant={variant}
      className={cn(
        "liquid-glass backdrop-blur-2xl backdrop-saturate-150",
        variant === "frosted" && "liquid-glass--frosted",
        !shadow && "liquid-glass--pill",
        className,
      )}
      style={glassStyle}
      {...props}
    />
  );
}

export default LiquidGlass;
