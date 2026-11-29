'use client';

import { useState } from 'react';

interface LogoCLGProps {
  className?: string;
}

export default function LogoCLG({ className = 'w-10 h-10' }: LogoCLGProps) {
  const [usarFallbackSvg, setUsarFallbackSvg] = useState(false);

  if (!usarFallbackSvg) {
    return (
      <img
        src="/logo-clg.png"
        alt="Connect Logística Global"
        onError={() => setUsarFallbackSvg(true)}
        className={`${className} rounded-full object-cover shadow-sm`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 200 200"
      className={`${className} rounded-full shadow-sm`}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Connect Logística Global"
    >
      <defs>
        <radialGradient id="clgBg" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#1449b8" />
          <stop offset="100%" stopColor="#071e63" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="98" fill="url(#clgBg)" stroke="#1e56cc" strokeWidth="3" />
      {/* Letra C */}
      <path
        d="M 74 72 C 52 72, 42 86, 42 102 C 42 118, 52 132, 74 132 L 78 120 C 62 120, 56 112, 56 102 C 56 92, 62 84, 78 84 Z"
        fill="#ffffff"
      />
      {/* Globo terráqueo dentro de C */}
      <circle cx="68" cy="102" r="14" fill="none" stroke="#38bdf8" strokeWidth="1.5" opacity="0.85" />
      <ellipse cx="68" cy="102" rx="7" ry="14" fill="none" stroke="#38bdf8" strokeWidth="1.2" opacity="0.85" />
      <line x1="54" y1="102" x2="82" y2="102" stroke="#38bdf8" strokeWidth="1.2" opacity="0.85" />
      {/* Letra L en azul brillante */}
      <path d="M 85 72 L 99 72 L 99 120 L 116 120 L 113 132 L 85 132 Z" fill="#1d8cf8" />
      {/* Letra G en blanco */}
      <path
        d="M 156 84 C 148 76, 138 72, 127 72 C 110 72, 99 85, 99 102 C 99 119, 110 132, 128 132 C 142 132, 152 125, 156 112 L 156 100 L 130 100 L 128 110 L 143 110 C 141 117, 135 121, 127 121 C 117 121, 112 113, 112 102 C 112 91, 118 83, 128 83 C 136 83, 142 86, 147 92 Z"
        fill="#ffffff"
      />
      {/* Texto inferior */}
      <text
        x="100"
        y="148"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="9.2"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="0.6"
      >
        CONNECT LOGÍSTICA GLOBAL
      </text>
      <text
        x="100"
        y="158"
        textAnchor="middle"
        fill="#7dd3fc"
        fontSize="5.2"
        fontWeight="600"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="1.1"
      >
        TU CONEXIÓN CON EL MUNDO
      </text>
    </svg>
  );
}
