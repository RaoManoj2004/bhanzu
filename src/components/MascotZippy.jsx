import React from 'react';

export default function MascotZippy({ size = 96, mood = "happy" }) {
  const eyeY = mood === "celebrate" ? 42 : 46;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className="animate-bob select-none pointer-events-none"
      role="img"
      aria-label="Zippy the star mascot"
    >
      {/* Drop shadow */}
      <ellipse cx="60" cy="108" rx="26" ry="6" fill="#0F172A" opacity="0.08" />

      {/* Main Star Body */}
      <path
        d="M60 8 L72 42 L108 42 L79 63 L90 98 L60 77 L30 98 L41 63 L12 42 L48 42 Z"
        fill="#FFC93C"
        stroke="#FFFFFF"
        strokeWidth="3"
      />

      {/* Eyes background */}
      <circle cx="46" cy={eyeY} r="6" fill="#FFFFFF" />
      <circle cx="74" cy={eyeY} r="6" fill="#FFFFFF" />

      {/* Pupils */}
      <circle cx="47" cy={eyeY + 1} r="3" fill="#1E293B" />
      <circle cx="75" cy={eyeY + 1} r="3" fill="#1E293B" />

      {/* Mouth */}
      {mood === "celebrate" ? (
        <path
          d="M48 62 Q60 76 72 62"
          stroke="#1E293B"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M50 62 Q60 70 70 62"
          stroke="#1E293B"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
        />
      )}

      {/* Rosy Cheeks */}
      <circle cx="36" cy="56" r="5" fill="#FF6B6B" opacity="0.8" />
      <circle cx="84" cy="56" r="5" fill="#FF6B6B" opacity="0.8" />
    </svg>
  );
}
