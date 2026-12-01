// Illustration d'accueil : une puce centrale reliée à des pistes de circuit imprimé.
// Des impulsions lumineuses parcourent les pistes (animation CSS, désactivée si "réduire les animations").
const TRACES = [
  { d: 'M270 180V130H180V70H90', end: [90, 70] },
  { d: 'M300 180V40', end: [300, 40] },
  { d: 'M330 180V120H420V70H520', end: [520, 70] },
  { d: 'M360 210H430V160H540V110H570', end: [570, 110] },
  { d: 'M360 240H570', end: [570, 240] },
  { d: 'M360 270H440V330H520V380', end: [520, 380] },
  { d: 'M330 300V350H410V420H500', end: [500, 420] },
  { d: 'M300 300V440', end: [300, 440] },
  { d: 'M270 300V370H190V430H100', end: [100, 430] },
  { d: 'M240 270H160V330H70V380', end: [70, 380] },
  { d: 'M240 240H30', end: [30, 240] },
  { d: 'M240 210H150V150H60V110', end: [60, 110] },
];

export default function HeroCircuit() {
  return (
    <svg className="hero-circuit" viewBox="0 0 600 480" role="img" aria-label="Une puce reliée à des pistes de circuit imprimé">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {TRACES.map((t, i) => (
          <g key={i}>
            <path d={t.d} className="trace" />
            <path d={t.d} className={`pulse ${i % 3 === 0 ? 'pulse-signal' : 'pulse-copper'}`} pathLength={100} style={{ animationDelay: `${(i * 0.55) % 4}s` }} />
          </g>
        ))}
      </g>
      {TRACES.map((t, i) => (
        <circle key={i} cx={t.end[0]} cy={t.end[1]} r="7" className="trace-pad" />
      ))}
      <g>
        {Array.from({ length: 5 }, (_, i) => (
          <g key={i} className="chip-pin">
            <rect x={252 + i * 24} y="168" width="6" height="14" rx="1" />
            <rect x={252 + i * 24} y="298" width="6" height="14" rx="1" />
            <rect x="228" y={192 + i * 24} width="14" height="6" rx="1" />
            <rect x="358" y={192 + i * 24} width="14" height="6" rx="1" />
          </g>
        ))}
        <rect x="240" y="180" width="120" height="120" rx="12" className="chip-body" />
        <rect x="262" y="202" width="76" height="76" rx="6" className="chip-die" />
        <path d="M276 224h48M276 240h34M276 256h42" className="chip-lines" />
      </g>
    </svg>
  );
}
