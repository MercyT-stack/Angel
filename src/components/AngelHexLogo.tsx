import React from 'react';

interface AngelHexLogoProps {
  className?: string;
  size?: number;
  glow?: boolean;
  title?: string;
}

/**
 * Angel's primary mark.
 *
 * The mark keeps the user's chosen hexagonal/core language, but is rebuilt as
 * a clean scalable SVG with layered depth so it can later be mirrored by the
 * 3D Angel visual system without changing the product identity.
 */
export const AngelHexLogo: React.FC<AngelHexLogoProps> = ({
  className = 'w-7 h-7',
  size = 28,
  glow = true,
  title = 'Angel',
}) => {
  const gradientId = `angel-mark-gradient-${size}`;
  const coreId = `angel-core-gradient-${size}`;
  const glowId = `angel-mark-glow-${size}`;

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-label={title}
      role="img"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 256 256"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={gradientId} x1="28" y1="22" x2="228" y2="236" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#A8FFFF" />
            <stop offset="0.38" stopColor="#28E8FF" />
            <stop offset="0.72" stopColor="#26A8FF" />
            <stop offset="1" stopColor="#6C63FF" />
          </linearGradient>
          <linearGradient id={`${gradientId}-inner`} x1="60" y1="52" x2="198" y2="202" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#E7FFFF" />
            <stop offset="0.5" stopColor="#32DFFF" />
            <stop offset="1" stopColor="#7167FF" />
          </linearGradient>
          <radialGradient id={coreId} cx="50%" cy="42%" r="65%">
            <stop offset="0" stopColor="#F4FFFF" />
            <stop offset="0.28" stopColor="#32F5FF" />
            <stop offset="0.7" stopColor="#149DFF" />
            <stop offset="1" stopColor="#5545FF" />
          </radialGradient>
          <filter id={glowId} x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {glow && (
          <path
            d="M128 19 222 73v110l-94 54-94-54V73Z"
            stroke="#28E8FF"
            strokeOpacity="0.18"
            strokeWidth="18"
            strokeLinejoin="round"
            filter={`url(#${glowId})`}
          />
        )}

        {/* Rear face gives the mark subtle depth without becoming visually noisy. */}
        <path
          d="M128 25 218 77v102l-90 52-90-52V77Z"
          stroke="#345BFF"
          strokeOpacity="0.38"
          strokeWidth="5"
          transform="translate(0 8)"
        />

        {/* Primary hexagonal frame. */}
        <path
          d="M128 19 222 73v110l-94 54-94-54V73Z"
          fill="#03111D"
          fillOpacity="0.86"
          stroke={`url(#${gradientId})`}
          strokeWidth="7"
          strokeLinejoin="round"
        />

        {/* Inner intelligence chamber. */}
        <path
          d="M128 57 188 91.5v69L128 195l-60-34.5v-69Z"
          fill="#04121F"
          fillOpacity="0.88"
          stroke={`url(#${gradientId}-inner)`}
          strokeWidth="5"
          strokeLinejoin="round"
        />

        <path
          d="M128 78 169 101.5v47L128 172l-41-23.5v-47Z"
          stroke="#28E8FF"
          strokeOpacity="0.48"
          strokeWidth="3"
        />

        {/* Central core — the point of awareness/connection. */}
        <circle cx="128" cy="125" r="20" fill="#20EFFF" fillOpacity="0.16" />
        <circle cx="128" cy="125" r="11" fill={`url(#${coreId})`} filter={`url(#${glowId})`} />
        <circle cx="124.5" cy="121.5" r="3.5" fill="#FFFFFF" fillOpacity="0.92" />
      </svg>
    </span>
  );
};
