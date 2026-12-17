import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge must know the custom type scale and radii from globals.css.
 * Otherwise `text-body` is read as a colour and silently drops `text-primary-fg`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["hero", "display", "amount", "title", "heading", "prose", "body", "small", "micro"],
      radius: ["control", "panel", "sheet"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
