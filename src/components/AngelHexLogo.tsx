import React from 'react';

interface AngelHexLogoProps {
  className?: string;
  size?: number;
  glow?: boolean;
}

export const AngelHexLogo: React.FC<AngelHexLogoProps> = ({
  className = "w-6 h-6",
  size = 24,
  glow = true
}) => {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {glow && (
        <div className="absolute inset-0 bg-cyan-400/20 rounded-full blur-md animate-pulse" />
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 text-cyan-400"
      >
        {/* Outer Hexagon */}
        <polygon
          points="12,2 21,7.2 21,16.8 12,22 3,16.8 3,7.2"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-300"
        />
        {/* Inner geometric core */}
        <polygon
          points="12,6 18,9.5 18,14.5 12,18 6,14.5 6,9.5"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeOpacity="0.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      </svg>
    </div>
  );
};
