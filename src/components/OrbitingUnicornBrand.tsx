import React from 'react';
import { ThemeId } from '../types/tracker';

interface OrbitingUnicornBrandProps {
  onClick?: () => void;
  size?: 'header' | 'hero';
  theme?: ThemeId;
}

export const OrbitingUnicornBrand: React.FC<OrbitingUnicornBrandProps> = ({
  onClick,
  size = 'header',
  theme = 'unicorn',
}) => {
  const isHero = size === 'hero';
  const isFrost = theme === 'frost';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        isFrost
          ? "Laurel's Calorie Tracker — Go to Home"
          : "Nin's Calorie Tracker — Go to Home"
      }
      className={`group relative inline-flex items-center justify-center rounded-2xl py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer ${
        isFrost ? 'px-5' : 'px-4'
      }`}
      style={{ outlineColor: 'var(--accent-primary)', transformStyle: 'preserve-3d' }}
    >
      {/* Subtle tilted orbital path around brand wordmark */}
      <svg
        viewBox={isFrost ? '0 0 144 52' : '0 0 110 52'}
        className={`pointer-events-none absolute inset-0 h-full w-full overflow-visible ${
          isHero ? 'scale-125' : ''
        }`}
        aria-hidden="true"
      >
        <ellipse
          cx={isFrost ? 72 : 55}
          cy="26"
          rx={isFrost ? 60 : 46}
          ry={isFrost ? 19 : 18}
          transform={isFrost ? 'rotate(-7 72 26)' : 'rotate(-8 55 26)'}
          fill="none"
          stroke="var(--accent-primary)"
          strokeOpacity="0.34"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
      </svg>

      {/* Brand Wordmark */}
      <span
        data-testid="nin-brand-title"
        className={`font-display relative z-10 font-bold tracking-tight transition-transform duration-200 group-hover:scale-105 ${
          isHero ? 'text-4xl' : 'text-2xl'
        }`}
        style={{ color: 'var(--brand-title)', transform: 'translateZ(0px)' }}
      >
        {isFrost ? 'Laurel' : 'Nin'}
      </span>

      {isFrost ? (
        /* Orbiting Botanical Sprout (Frost White theme only) */
        <span
          data-testid="frost-brand-sprout"
          className="animate-sprout-orbit pointer-events-none absolute flex items-center justify-center"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 34 34"
            className={`animate-sprout-sway ${isHero ? 'h-9 w-9' : 'h-6 w-6'}`}
            fill="none"
          >
            {/* Tiny soil / frost dew base */}
            <ellipse cx="17" cy="28.5" rx="4.5" ry="1.6" fill="#94a3b8" fillOpacity="0.45" />
            {/* Curved stem */}
            <path
              d="M17 28 C17 22, 16.8 18, 17 13.5"
              stroke="#059669"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Left sprout leaf */}
            <path
              d="M16.8 17.5 C11.5 17.5, 6.8 14.5, 6.2 9.5 C11.5 9.2, 15.6 12, 16.8 17.5 Z"
              fill="#6ee7b7"
              stroke="#047857"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M15.4 16.2 C12.4 14.4, 10.2 12.6, 8.6 11"
              stroke="#ecfdf5"
              strokeWidth="1.15"
              strokeLinecap="round"
              opacity="0.9"
            />
            {/* Right sprout leaf */}
            <path
              d="M17.2 15.2 C22.5 15, 27.2 11.8, 28 6.8 C22.8 6.6, 18.4 9.6, 17.2 15.2 Z"
              fill="#34d399"
              stroke="#047857"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M18.6 13.8 C21.5 12, 23.8 10.2, 25.5 8.5"
              stroke="#ecfdf5"
              strokeWidth="1.15"
              strokeLinecap="round"
              opacity="0.9"
            />
            {/* Dewdrop frost sparkle */}
            <circle cx="22.8" cy="9.4" r="1.1" fill="#ffffff" opacity="0.92" />
          </svg>
        </span>
      ) : (
        /* Running / Orbiting Pastel Crayon Unicorn (all other themes) */
        <span
          className="animate-unicorn-orbit pointer-events-none absolute flex items-center justify-center"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 40 34"
            className={`animate-unicorn-gallop ${isHero ? 'h-9 w-10' : 'h-6 w-7'}`}
            fill="none"
          >
            {/* Tail */}
            <path
              d="M8 18 C3 16, 2 22, 6 24"
              stroke="#ec4899"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Body */}
            <path
              d="M10 18 C13 13, 21 13, 24 15 C26 11, 29 9, 32 10 C35 11, 34 15, 31 16 C29 17, 28 19, 27 21 C24 23, 14 23, 10 18 Z"
              fill="#ffffff"
              stroke="var(--accent-primary)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Mane */}
            <path
              d="M24 11 C21 9, 20 13, 22 15"
              stroke="#a855f7"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Golden Horn */}
            <path
              d="M31 10 L37 4 L33 12 Z"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            {/* Galloping legs */}
            <path d="M13 22 L10 29" stroke="var(--accent-primary)" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M17 22 L19 29" stroke="var(--accent-primary)" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M24 22 L28 28" stroke="var(--accent-primary)" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M26 20 L32 24" stroke="var(--accent-primary)" strokeWidth="1.8" strokeLinecap="round" />
            {/* Tiny eye */}
            <circle cx="30.5" cy="13" r="0.9" fill="#2d1b26" />
          </svg>
        </span>
      )}
    </button>
  );
};
