import { DM_Sans, EB_Garamond } from "next/font/google";

/**
 * Polices de la boutique. Pour un autre projet : changer les imports et
 * garder les noms de variables (--font-body / --font-heading), utilisés dans theme.css.
 */
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const heading = EB_Garamond({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-heading", display: "swap" });

export const fontVariables = [body.variable, heading.variable].join(" ");
