'use client';

import React from 'react';

interface PlacifyLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'full' | 'mark';
  showTagline?: boolean;
  darkSurface?: boolean;
  className?: string;
}

/**
 * Custom architectural brand emblem for Placify.
 * Combines a precision monolith 'P' silhouette with a calibrated ascent ribbon
 * and copper milestone beacon — designed without generic AI sparkle tropes.
 */
export function PlacifyLogo({
  size = 'md',
  variant = 'full',
  showTagline = false,
  darkSurface = false,
  className = '',
}: PlacifyLogoProps) {
  const dimensions = {
    sm: { box: 28, title: 'text-sm', tag: 'text-[9px]' },
    md: { box: 34, title: 'text-[17px]', tag: 'text-[10px]' },
    lg: { box: 42, title: 'text-xl', tag: 'text-[11px]' },
  }[size];

  const markBg = darkSurface ? '#FAF8F5' : '#0F5243';
  const markStem = darkSurface ? '#0F5243' : '#FAF8F5';
  const markAccent = '#D95D39'; // Burnished Copper milestone beacon
  const markStroke = darkSurface ? '#11221E' : '#0A3B30';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Bespoke Geometric Monogram */}
      <svg
        width={dimensions.box}
        height={dimensions.box}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 group-hover:scale-[1.04]"
        aria-label="Placify Logo Mark"
      >
        {/* Chamfered Architectural Tile */}
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="11"
          fill={markBg}
          stroke={markStroke}
          strokeWidth="1.2"
        />

        {/* Subtle Inner Architectural Grid Hairline */}
        <path
          d="M11 8V32M8 29H32"
          stroke={darkSurface ? 'rgba(15,82,67,0.12)' : 'rgba(250,248,245,0.12)'}
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* Stylized 'P' Monolith Pillar */}
        <path
          d="M12.5 30V11.5C12.5 10.6716 13.1716 10 14 10H22.2C26.4 10 29.2 12.6 29.2 16.5C29.2 20.4 26.4 23 22.2 23H16.8"
          stroke={markStem}
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Ascending Trajectory Diagonal Cut */}
        <path
          d="M17.5 23L25.8 14.7"
          stroke={markAccent}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Summit Milestone Beacon */}
        <circle cx="27.2" cy="13.3" r="2.7" fill={markAccent} />
        <circle cx="27.2" cy="13.3" r="1.1" fill={markBg} />
      </svg>

      {variant === 'full' && (
        <div className="flex flex-col leading-none">
          <div className="flex items-baseline gap-1">
            <span
              className={`font-heading font-extrabold tracking-tight ${dimensions.title} ${
                darkSurface ? 'text-[#FAF8F5]' : 'text-[#11221E]'
              }`}
            >
              Placify
            </span>
            <span
              className="w-1.5 h-1.5 rounded-full bg-[#D95D39] inline-block mb-0.5"
              aria-hidden="true"
            />
          </div>
          {showTagline && (
            <span
              className={`${dimensions.tag} font-mono tracking-wider uppercase mt-0.5 ${
                darkSurface ? 'text-[#FAF8F5]/65' : 'text-[#6B6359]'
              }`}
            >
              Career Atelier
            </span>
          )}
        </div>
      )}
    </div>
  );
}
