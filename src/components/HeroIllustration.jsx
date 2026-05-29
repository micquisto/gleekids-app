export default function HeroIllustration() {
  return (
    <div className="hero-illustration" aria-label="Kids learning English with an online ESL teacher">
      <svg viewBox="0 0 620 460" role="img">
        <rect className="hero-board" x="88" y="56" width="360" height="250" />
        <rect className="hero-board-top" x="110" y="84" width="220" height="28" />
        <path className="hero-line" d="M128 144h260M128 178h210M128 212h245" />
        <rect className="hero-screen" x="388" y="124" width="142" height="126" />
        <circle className="teacher-face" cx="459" cy="170" r="30" />
        <path className="teacher-hair" d="M426 168c8-36 58-42 70-5-22-10-40-10-70 5z" />
        <path className="teacher-shirt" d="M414 244c12-32 76-32 90 0z" />
        <rect className="desk" x="58" y="314" width="504" height="54" />
        <rect className="book one" x="128" y="278" width="86" height="48" />
        <rect className="book two" x="224" y="284" width="86" height="42" />
        <g className="student left">
          <circle cx="166" cy="252" r="28" />
          <path d="M132 314c8-46 60-46 70 0z" />
          <path d="M138 250c12-32 50-30 58-2-18-7-36-7-58 2z" />
        </g>
        <g className="student right">
          <circle cx="362" cy="258" r="28" />
          <path d="M328 314c8-46 60-46 70 0z" />
          <path d="M335 252c18-28 48-22 56 8-18-8-33-9-56-8z" />
        </g>
        <g className="sparkles">
          <path d="M520 72l10 18 18 10-18 10-10 18-10-18-18-10 18-10z" />
          <path d="M74 94l7 12 12 7-12 7-7 12-7-12-12-7 12-7z" />
          <path d="M520 292l8 14 14 8-14 8-8 14-8-14-14-8 14-8z" />
        </g>
      </svg>
    </div>
  )
}
