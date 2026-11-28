/** Composición del hero: un escritorio visto en planta, con anotaciones técnicas. */
export function HeroDesk() {
  const ink = "#2B48D6";
  const label = { fontFamily: "var(--font-jetbrains), ui-monospace, monospace", fontSize: 11, fill: ink, letterSpacing: "0.04em" } as const;
  return (
    <svg viewBox="0 0 640 560" className="h-full w-full" role="img" aria-label="Escritorio visto desde arriba con productos Plano: desk mat, teclado, lámpara, bandeja y soporte">
      <defs>
        <pattern id="hero-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke={ink} strokeWidth="0.5" opacity="0.14" />
        </pattern>
        <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#CDAA80" />
          <stop offset="1" stopColor="#B88F63" />
        </linearGradient>
      </defs>
      <rect width="640" height="560" fill="#ECE7DC" />
      <rect width="640" height="560" fill="url(#hero-grid)" />
      {/* escritorio */}
      <rect x="56" y="70" width="528" height="400" rx="10" fill="url(#wood)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M56 ${120 + i * 78} C 220 ${110 + i * 78}, 400 ${134 + i * 78}, 584 ${118 + i * 78}`} stroke="#A98159" strokeWidth="1" fill="none" opacity="0.35" />
      ))}
      {/* monitor sobre elevador */}
      <rect x="188" y="88" width="264" height="44" rx="6" fill="#6E4B33" />
      <rect x="208" y="96" width="224" height="16" rx="4" fill="#2E2F2C" />
      {/* desk mat */}
      <rect x="110" y="196" width="420" height="200" rx="16" fill="#2E2F2C" />
      <rect x="120" y="206" width="400" height="180" rx="12" fill="none" stroke="#55574F" strokeDasharray="3 5" />
      {/* teclado */}
      <rect x="168" y="246" width="232" height="92" rx="12" fill="#C9CED1" />
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 13 }, (_, c) => <rect key={`${r}-${c}`} x={178 + c * 16.8} y={256 + r * 17} width="13" height="13" rx="2.5" fill={r === 0 && c === 0 ? ink : "#EEF0F1"} />),
      )}
      <rect x="230" y="324" width="100" height="10" rx="2.5" fill="#EEF0F1" />
      {/* mouse */}
      <rect x="432" y="270" width="40" height="62" rx="20" fill="#F1EFEA" />
      <path d="M452 272 V292" stroke="#C9C6BF" strokeWidth="1.5" />
      {/* lámpara */}
      <circle cx="510" cy="140" r="30" fill="#C8613F" />
      <circle cx="510" cy="140" r="12" fill="#A44E31" />
      <path d="M510 140 L470 190" stroke="#C8613F" strokeWidth="9" strokeLinecap="round" />
      {/* bandeja + taza + planta */}
      <rect x="84" y="402" width="120" height="52" rx="8" fill="#D8C9AE" />
      <rect x="92" y="410" width="104" height="36" rx="5" fill="#C79A69" />
      <circle cx="122" cy="428" r="9" fill="none" stroke="#7F8489" strokeWidth="3" />
      <circle cx="560" cy="420" r="26" fill="#F1EFEA" />
      <circle cx="560" cy="420" r="18" fill="#6F4E37" />
      <circle cx="96" cy="120" r="30" fill="#CFC6B5" />
      <circle cx="90" cy="114" r="18" fill="#7F9A78" />
      <circle cx="104" cy="126" r="14" fill="#6C8766" />
      {/* anotaciones */}
      <g stroke={ink} strokeWidth="1" fill="none">
        <path d="M520 220 L600 220 L600 300" strokeDasharray="4 3" />
        <circle cx="520" cy="220" r="3.5" fill={ink} />
        <path d="M284 246 L284 30 L360 30" strokeDasharray="4 3" />
        <circle cx="284" cy="246" r="3.5" fill={ink} />
        <path d="M510 110 L510 40 L560 40" strokeDasharray="4 3" />
        <circle cx="510" cy="110" r="3.5" fill={ink} />
        <path d="M144 454 L144 510 L230 510" strokeDasharray="4 3" />
        <circle cx="144" cy="454" r="3.5" fill={ink} />
        <path d="M110 488 L530 488 M110 482 V494 M530 482 V494" />
      </g>
      <text x="366" y="34" {...label}>TECLADO PLANO 75</text>
      <text x="566" y="44" {...label}>FARO</text>
      <text x="604" y="316" {...label} textAnchor="end">MAT LINO</text>
      <text x="236" y="514" {...label}>BANDEJA MODULAR</text>
      <text x="320" y="477" {...label} textAnchor="middle">900 MM</text>
    </svg>
  );
}
