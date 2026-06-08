import React from 'react';

// Subtle Telegram-style dot pattern wallpaper rendered as SVG
export const Wallpaper: React.FC<{ width: number; height: number }> = ({ width, height }) => (
  <svg
    width={width}
    height={height}
    style={{ position: 'absolute', inset: 0 }}
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <pattern id="dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
        <circle cx="12" cy="12" r="1.5" fill="#ffffff10" />
      </pattern>
    </defs>
    <rect width={width} height={height} fill="url(#dots)" />
  </svg>
);
