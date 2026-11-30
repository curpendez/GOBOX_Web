// src/components/LogoCGL.tsx
'use client';

import { useState } from 'react';

interface LogoCGLProps {
  className?: string;
}

export default function LogoCGL({ className = 'w-10 h-10' }: LogoCGLProps) {
  const [usarFallbackSvg, setUsarFallbackSvg] = useState(false);

  if (!usarFallbackSvg) {
    return (
      <img
        src="/logo-cgl.png"
        alt="Connect Global Logistic (CGL)"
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
      aria-label="Connect Global Logistic"
    >
      <circle cx="100" cy="100" r="98" fill="#071d54" />
      <text
        x="100"
        y="108"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="52"
        fontWeight="900"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        CGL
      </text>
      <text
        x="100"
        y="134"
        textAnchor="middle"
        fill="#38bdf8"
        fontSize="8.5"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="0.8"
      >
        CONNECT GLOBAL LOGISTIC
      </text>
      <text
        x="100"
        y="146"
        textAnchor="middle"
        fill="#cbd5e1"
        fontSize="5.4"
        fontWeight="600"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="1"
      >
        TU CONEXIÓN CON EL MUNDO
      </text>
    </svg>
  );
}
