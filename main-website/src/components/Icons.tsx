// Iconografía INIMEG: retícula 24px, trazo 1.5, terminaciones rectas, ángulos de 45°.
// Coherente con el isotipo (barras y diagonales). Usar siempre con currentColor.
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = ({ size = 20, ...rest }: P) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
  "aria-hidden": true,
  focusable: false,
  ...rest,
});

export const ArrowRight = (p: P) => (
  <svg {...base(p)}><path d="M4 12h15M13 6l6 6-6 6" /></svg>
);
export const ArrowUpRight = (p: P) => (
  <svg {...base(p)}><path d="M7 17L17 7M8 7h9v9" /></svg>
);
export const IconWeb = (p: P) => (
  <svg {...base(p)}><rect x="3" y="4" width="18" height="16" /><path d="M3 8.5h18M6 6.25h.01M8.5 6.25h.01" /><path d="M7 13h6M7 16h10" /></svg>
);
export const IconApp = (p: P) => (
  <svg {...base(p)}><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="11" /><rect x="3" y="14" width="7" height="7" /><path d="M14 18h7M14 21h4" /></svg>
);
export const IconAutomation = (p: P) => (
  <svg {...base(p)}><path d="M4 7h10l-3-3M20 17H10l3 3" /><path d="M18 4v6M6 14v6" /></svg>
);
export const IconConsulting = (p: P) => (
  <svg {...base(p)}><path d="M4 20V10M10 20V4M16 20v-7" /><path d="M14.5 6.5L20 4l-1 5.5" /></svg>
);
export const IconMail = (p: P) => (
  <svg {...base(p)}><rect x="3" y="5" width="18" height="14" /><path d="M3 6l9 7 9-7" /></svg>
);
export const IconChat = (p: P) => (
  <svg {...base(p)}><path d="M4 4h16v12H9l-5 4V4z" /><path d="M8 9h8M8 12h5" /></svg>
);
export const IconCheck = (p: P) => (
  <svg {...base(p)}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const IconAlert = (p: P) => (
  <svg {...base(p)}><path d="M12 3l10 18H2L12 3z" /><path d="M12 10v5M12 18h.01" /></svg>
);
export const IconMenu = (p: P) => (
  <svg {...base(p)}><path d="M3 8h18M3 16h18" /></svg>
);
export const IconClose = (p: P) => (
  <svg {...base(p)}><path d="M5 5l14 14M19 5L5 19" /></svg>
);
export const IconPlus = (p: P) => (
  <svg {...base(p)}><path d="M12 4v16M4 12h16" /></svg>
);

export const serviceIcons = {
  "web-development": IconWeb,
  "web-applications": IconApp,
  "business-automation": IconAutomation,
  "technology-consulting": IconConsulting,
} as const;
