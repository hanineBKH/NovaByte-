import { useId, type ReactElement } from 'react';
import type { Category } from '../../types';

interface Props {
  category: Category;
  accent: string;
  /** Précise la forme : HDD pour le stockage, Souris / Clavier / Casque pour les périphériques */
  variant?: string;
  label?: string;
  className?: string;
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/**
 * Illustrations vectorielles des produits (aucune image externe à charger).
 * Les couleurs neutres viennent des variables CSS --art-*, ce qui adapte le dessin aux thèmes clair/sombre.
 */
export default function ProductArt({ category, accent, variant, label, className }: Props) {
  const id = useId();
  const L = 'var(--art-line)';
  const B = 'var(--art-body)';
  const B2 = 'var(--art-body-2)';
  const gold = '#e0b84f';
  const common = { stroke: L, strokeWidth: 1.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

  let shape: ReactElement;

  switch (category) {
    case 'cpu':
      shape = (
        <g {...common}>
          {range(8).map((i) => (
            <g key={i} stroke={gold}>
              <path d={`M${68 + i * 9} 22v10M${68 + i * 9} 118v10`} />
              <path d={`M32 ${46 + i * 9}h10M158 ${46 + i * 9}h10`} />
            </g>
          ))}
          <rect x="45" y="32" width="110" height="86" rx="9" fill={B} />
          <rect x="45" y="32" width="110" height="86" rx="9" fill={`url(#${id}-sheen)`} stroke="none" />
          <rect x="70" y="52" width="60" height="46" rx="5" fill={accent} fillOpacity=".9" />
          <path d="M80 62h40M80 75h28M80 88h34" stroke="#0d1f1b" strokeOpacity=".55" />
          <path d="M45 44l12-12" stroke={accent} />
        </g>
      );
      break;
    case 'motherboard':
      shape = (
        <g {...common}>
          <rect x="38" y="14" width="124" height="122" rx="6" fill={B} />
          <rect x="52" y="28" width="38" height="38" rx="3" fill={B2} stroke={accent} strokeWidth="2.4" />
          <rect x="60" y="36" width="22" height="22" rx="2" fill={accent} fillOpacity=".85" stroke="none" />
          {range(4).map((i) => (
            <rect key={i} x={108 + i * 11} y="24" width="6" height="52" rx="2" fill={B2} />
          ))}
          <rect x="52" y="98" width="86" height="8" rx="3" fill={B2} />
          <rect x="52" y="114" width="60" height="6" rx="3" fill={B2} />
          <path d="M96 40h6M96 52h6M52 82h30M120 92v-10h24" stroke={accent} strokeOpacity=".7" />
          {range(3).map((i) => (
            <rect key={i} x={52 + i * 12} y="72" width="9" height="7" rx="1.5" fill={gold} stroke="none" />
          ))}
        </g>
      );
      break;
    case 'ram':
      shape = (
        <g {...common}>
          {range(24).map((i) => (
            <path key={i} d={`M${27 + i * 6.4} 104v13`} stroke={gold} strokeWidth="3" />
          ))}
          <rect x="18" y="40" width="164" height="66" rx="5" fill={B} />
          <rect x="18" y="40" width="164" height="36" rx="5" fill={accent} fillOpacity=".92" />
          <path d="M30 58h60M30 66h40" stroke="#0d1f1b" strokeOpacity=".5" strokeWidth="3" />
          {range(4).map((i) => (
            <rect key={i} x={32 + i * 36} y="82" width="26" height="18" rx="2" fill={B2} />
          ))}
          <path d="M94 104v6" />
        </g>
      );
      break;
    case 'gpu':
      shape = (
        <g {...common}>
          {range(6).map((i) => (
            <path key={i} d={`M${44 + i * 7} 106v12`} stroke={gold} strokeWidth="3" />
          ))}
          <rect x="12" y="34" width="8" height="78" rx="2" fill={B2} />
          <rect x="20" y="40" width="168" height="66" rx="8" fill={B} />
          <rect x="20" y="40" width="168" height="8" rx="4" fill={accent} fillOpacity=".92" />
          {[72, 136].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="78" r="25" fill={B2} />
              <circle cx={cx} cy="78" r="6" fill={accent} stroke="none" />
              {range(5).map((i) => (
                <path key={i} d={`M${cx} 78 L${cx + 22 * Math.cos((i * 2 * Math.PI) / 5)} ${78 + 22 * Math.sin((i * 2 * Math.PI) / 5)}`} />
              ))}
            </g>
          ))}
          <path d="M176 58v28" stroke={accent} />
        </g>
      );
      break;
    case 'storage':
      shape =
        variant === 'HDD' ? (
          <g {...common}>
            <rect x="48" y="16" width="104" height="118" rx="9" fill={B} />
            <circle cx="100" cy="68" r="38" fill={B2} />
            <circle cx="100" cy="68" r="12" fill={accent} fillOpacity=".9" />
            <path d="M138 28l-30 36" strokeWidth="3" stroke={accent} />
            <rect x="60" y="116" width="40" height="10" rx="2" fill={B2} />
          </g>
        ) : (
          <g {...common}>
            {range(10).map((i) => (
              <path key={i} d={`M${24 + i * 6}  ${96}v10`} stroke={gold} strokeWidth="3" />
            ))}
            <rect x="22" y="48" width="158" height="50" rx="5" fill={B} />
            <circle cx="34" cy="73" r="5" fill="none" />
            <rect x="52" y="58" width="42" height="30" rx="3" fill={accent} fillOpacity=".9" />
            <rect x="104" y="58" width="30" height="30" rx="3" fill={B2} />
            <rect x="142" y="58" width="28" height="30" rx="3" fill={B2} />
          </g>
        );
      break;
    case 'psu':
      shape = (
        <g {...common}>
          <rect x="30" y="34" width="124" height="86" rx="8" fill={B} />
          <circle cx="86" cy="77" r="31" fill={B2} />
          <circle cx="86" cy="77" r="7" fill={accent} stroke="none" />
          {range(6).map((i) => (
            <path key={i} d={`M${86 + 29 * Math.cos(i * 1.0472)} ${77 + 29 * Math.sin(i * 1.0472)} L86 77`} strokeOpacity=".6" />
          ))}
          <rect x="132" y="44" width="14" height="66" rx="3" fill={accent} fillOpacity=".9" />
          <path d="M154 56c20 0 20 12 30 12M154 78c20 0 20 12 30 12" stroke={accent} strokeWidth="2.4" />
        </g>
      );
      break;
    case 'case':
      shape = (
        <g {...common}>
          <rect x="56" y="12" width="88" height="124" rx="8" fill={B} />
          <rect x="64" y="22" width="56" height="94" rx="4" fill={B2} />
          <circle cx="92" cy="46" r="14" fill="none" stroke={accent} />
          <circle cx="92" cy="46" r="3" fill={accent} stroke="none" />
          <rect x="74" y="72" width="36" height="9" rx="2" fill={accent} fillOpacity=".85" stroke="none" />
          <rect x="74" y="92" width="30" height="6" rx="2" fill={B} />
          <rect x="128" y="24" width="8" height="92" rx="3" fill={accent} fillOpacity=".8" stroke="none" />
          <path d="M66 136v6M134 136v6" strokeWidth="3" />
        </g>
      );
      break;
    case 'laptop':
      shape = (
        <g {...common}>
          <rect x="44" y="24" width="112" height="76" rx="7" fill={B} />
          <rect x="51" y="31" width="98" height="62" rx="3" fill={accent} fillOpacity=".85" />
          <path d="M58 82l22-18 14 10 20-26 24 20" stroke="#0d1f1b" strokeOpacity=".4" strokeWidth="2.4" fill="none" />
          <path d="M22 104h156l-10 14H32z" fill={B2} />
          <path d="M86 108h28" />
        </g>
      );
      break;
    case 'monitor':
      shape = (
        <g {...common}>
          <rect x="30" y="22" width="140" height="84" rx="7" fill={B} />
          <rect x="37" y="29" width="126" height="70" rx="3" fill={accent} fillOpacity=".85" />
          <path d="M44 90l30-24 20 14 28-34 36 30" stroke="#0d1f1b" strokeOpacity=".4" strokeWidth="2.4" fill="none" />
          <path d="M92 106h16l3 16H89z" fill={B2} />
          <rect x="68" y="122" width="64" height="7" rx="3.5" fill={B2} />
        </g>
      );
      break;
    default:
      shape =
        variant === 'Clavier' ? (
          <g {...common}>
            <rect x="18" y="38" width="164" height="76" rx="8" fill={B} />
            {range(4).map((r) =>
              range(r === 3 ? 7 : 12).map((c) => (
                <rect key={`${r}-${c}`} x={r === 3 ? 56 + c * 11 : 28 + c * 12.4} y={48 + r * 16} width={r === 3 ? 9 : 10} height="11" rx="2" fill={r === 0 && c < 2 ? accent : B2} fillOpacity={r === 0 && c < 2 ? 0.9 : 1} />
              ))
            )}
          </g>
        ) : variant === 'Casque' ? (
          <g {...common}>
            <path d="M46 88C44 30 156 30 154 88" fill="none" strokeWidth="7" stroke={B2} />
            <path d="M46 88C44 30 156 30 154 88" fill="none" strokeWidth="1.6" />
            <rect x="32" y="80" width="30" height="46" rx="12" fill={accent} fillOpacity=".9" />
            <rect x="138" y="80" width="30" height="46" rx="12" fill={accent} fillOpacity=".9" />
            <path d="M44 126c0 14 14 16 26 16" />
          </g>
        ) : (
          <g {...common}>
            <path d="M100 18C134 18 150 44 150 80c0 36-22 54-50 54s-50-18-50-54c0-36 16-62 50-62z" fill={B} />
            <path d="M100 18v52M50 70h100" />
            <rect x="95" y="34" width="10" height="20" rx="5" fill={accent} stroke="none" />
            <path d="M62 104c10 10 66 10 76 0" strokeOpacity=".5" />
          </g>
        );
  }

  return (
    <svg className={className} viewBox="0 0 200 150" role="img" aria-label={label ?? category} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id={`${id}-glow`} cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor={accent} stopOpacity=".32" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity=".14" />
          <stop offset="60%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="78" rx="92" ry="66" fill={`url(#${id}-glow)`} />
      {shape}
    </svg>
  );
}
