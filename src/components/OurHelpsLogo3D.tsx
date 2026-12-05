import React, { useId, useState } from 'react';

interface OurHelpsLogo3DProps {
  size?: 'sm' | 'md';
}

export const OurHelpsLogo3D: React.FC<OurHelpsLogo3DProps> = ({ size = 'md' }) => {
  const uid = useId().replace(/:/g, '');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 16, ry: px * 16 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const iconSize = size === 'sm' ? 'h-10 w-10' : 'h-11 w-11 sm:h-12 sm:w-12';
  const titleSize = size === 'sm' ? 'text-xl sm:text-2xl' : 'text-[1.4rem] sm:text-[1.65rem]';
  const subSize = size === 'sm' ? 'text-[8.5px]' : 'text-[9px] sm:text-[10px]';

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: '700px',
      }}
      className="group inline-flex select-none items-center gap-2.5 py-0.5"
    >
      <div
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
        }}
        className="flex items-center gap-2.5 transition-transform duration-200 ease-out"
      >
        {/* 3D Layered Pin, Roof, Workers, Hand & Swoosh Emblem */}
        <div
          style={{ transform: 'translateZ(10px)' }}
          className={`relative shrink-0 ${iconSize} drop-shadow-[0_6px_10px_rgba(29,78,216,0.28)] transition-transform duration-200 group-hover:scale-105`}
        >
          <svg
            viewBox="0 0 120 124"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              {/* 3D Glossy Royal Blue Gradient */}
              <linearGradient id={`${uid}-blue3d`} x1="18" y1="8" x2="96" y2="110" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="45%" stopColor="#1D4ED8" />
                <stop offset="100%" stopColor="#1E3A8A" />
              </linearGradient>

              {/* 3D Extruded Dark Back Wall */}
              <linearGradient id={`${uid}-extrude`} x1="20" y1="10" x2="100" y2="112" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1E40AF" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>

              {/* 3D Saffron-Orange Swoosh Gradient */}
              <linearGradient id={`${uid}-swoosh3d`} x1="8" y1="92" x2="112" y2="20" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FBBF24" />
                <stop offset="50%" stopColor="#F97316" />
                <stop offset="100%" stopColor="#C2410C" />
              </linearGradient>

              {/* 3D Sphere Lighting for Orange Person */}
              <radialGradient id={`${uid}-pOrange`} cx="35%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="55%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#B45309" />
              </radialGradient>

              {/* 3D Sphere Lighting for Blue Center Person */}
              <radialGradient id={`${uid}-pBlue`} cx="35%" cy="28%" r="68%">
                <stop offset="0%" stopColor="#93C5FD" />
                <stop offset="50%" stopColor="#1D4ED8" />
                <stop offset="100%" stopColor="#172554" />
              </radialGradient>

              {/* 3D Sphere Lighting for Green Person */}
              <radialGradient id={`${uid}-pGreen`} cx="35%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#86EFAC" />
                <stop offset="55%" stopColor="#16A34A" />
                <stop offset="100%" stopColor="#14532D" />
              </radialGradient>

              {/* Ground Shadow */}
              <radialGradient id={`${uid}-ground`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#0F172A" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* 3D Floor Shadow */}
            <ellipse cx="60" cy="117" rx="28" ry="6" fill={`url(#${uid}-ground)`} />

            {/* 3D Extruded Back Layer (Depth thickness) */}
            <g transform="translate(3, 4)" opacity="0.9">
              <path
                d="M60 8C35.7 8 16 27.2 16 51.2C16 74.5 41.2 98.5 60 112C78.8 98.5 104 74.5 104 51.2C104 27.2 84.3 8 60 8Z"
                fill={`url(#${uid}-extrude)`}
              />
            </g>

            {/* Main 3D Outer Location Pin */}
            <path
              d="M60 8C35.7 8 16 27.2 16 51.2C16 74.5 41.2 98.5 60 112C78.8 98.5 104 74.5 104 51.2C104 27.2 84.3 8 60 8Z"
              fill={`url(#${uid}-blue3d)`}
            />
            {/* Top-left 3D Rim Highlight */}
            <path
              d="M23 48C23 29 39.5 13.5 60 13.5C73 13.5 84.5 19.5 91 29"
              stroke="#BFDBFE"
              strokeOpacity="0.55"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Crisp White Recessed Inner Medallion */}
            <circle cx="60" cy="49" r="32.5" fill="#FFFFFF" />
            <circle
              cx="60"
              cy="49"
              r="32.5"
              stroke="#1E3A8A"
              strokeOpacity="0.16"
              strokeWidth="1.5"
            />

            {/* 3D House Roof + Window */}
            <path
              d="M35 43L60 24.5L85 43L82.2 46.2L60 29.8L37.8 46.2L35 43Z"
              fill="#1E3A8A"
            />
            <path
              d="M35 42L60 23L85 42L82.2 45.2L60 28.5L37.8 45.2L35 42Z"
              fill={`url(#${uid}-blue3d)`}
            />
            <g fill="#1D4ED8">
              <rect x="55.5" y="34.5" width="3.8" height="3.8" rx="0.6" />
              <rect x="60.7" y="34.5" width="3.8" height="3.8" rx="0.6" />
              <rect x="55.5" y="39.5" width="3.8" height="3.8" rx="0.6" />
              <rect x="60.7" y="39.5" width="3.8" height="3.8" rx="0.6" />
            </g>

            {/* 3D Spherical Workers / Helpers Trio */}
            {/* Left Orange Helper */}
            <circle cx="43.5" cy="54" r="5.6" fill={`url(#${uid}-pOrange)`} />
            <path
              d="M34.5 72C34.5 65.5 38.5 61.5 43.5 61.5C48.5 61.5 52.5 65.5 52.5 72Z"
              fill={`url(#${uid}-pOrange)`}
            />
            {/* Right Green Helper */}
            <circle cx="76.5" cy="54" r="5.6" fill={`url(#${uid}-pGreen)`} />
            <path
              d="M67.5 72C67.5 65.5 71.5 61.5 76.5 61.5C81.5 61.5 85.5 65.5 85.5 72Z"
              fill={`url(#${uid}-pGreen)`}
            />
            {/* Center Blue Primary Person */}
            <circle cx="60" cy="52" r="7" fill={`url(#${uid}-pBlue)`} />
            <path
              d="M47.5 73.5C47.5 65.2 53 60.5 60 60.5C67 60.5 72.5 65.2 72.5 73.5Z"
              fill={`url(#${uid}-pBlue)`}
            />

            {/* Caring 3D Hand Cradling Bottom */}
            <path
              d="M27 72C33 67.5 41 68.5 49 72.5C56 76 67 76.5 79 72.5C84.5 70.7 89 72.8 89 76.5C89 80 84 85 73 88.5C63 91.5 52 91 40 85.5C32 82 27 77 27 72Z"
              fill={`url(#${uid}-blue3d)`}
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <path
              d="M34 73C41 70 48 73 57 75.5"
              stroke="#93C5FD"
              strokeOpacity="0.65"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* 3D Orbiting Orange Swoosh */}
            <path
              d="M14 82C4 66 19 42 54 27C85 13 111 17 114 31C115.5 39 107 49 95 57C104 49 109 40 107 34C103 23 80 21 53 33C25 45 10 66 18 79C21 84 26 87 31 89C23 88 17 86 14 82Z"
              fill={`url(#${uid}-extrude)`}
              transform="translate(1.5, 2)"
              opacity="0.32"
            />
            <path
              d="M14 82C4 66 19 42 54 27C85 13 111 17 114 31C115.5 39 107 49 95 57C104 49 109 40 107 34C103 23 80 21 53 33C25 45 10 66 18 79C21 84 26 87 31 89C23 88 17 86 14 82Z"
              fill={`url(#${uid}-swoosh3d)`}
            />
          </svg>
        </div>

        {/* 3D Extruded Wordmark & Tagline */}
        <div
          style={{ transform: 'translateZ(6px)' }}
          className="flex flex-col items-start leading-none"
        >
          <div className={`font-display font-black tracking-tight ${titleSize} flex items-baseline`}>
            <span
              className="text-blue-600 dark:text-blue-400"
              style={{
                textShadow:
                  '0 1px 0 #1E40AF, 0 2px 0 #1E3A8A, 0 3px 0 #172554, 0 5px 8px rgba(30, 58, 138, 0.28)',
              }}
            >
              OUR
            </span>
            <span
              className="text-orange-500 dark:text-orange-400"
              style={{
                textShadow:
                  '0 1px 0 #EA580C, 0 2px 0 #C2410C, 0 3px 0 #9A3412, 0 5px 8px rgba(194, 65, 12, 0.28)',
              }}
            >
              HELPS
            </span>
          </div>

          <div className={`mt-1 flex items-center gap-1.5 font-semibold tracking-wide text-blue-950 dark:text-stone-300 ${subSize}`}>
            <span className="h-[2px] w-3.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            <span>Every Service, One Place.</span>
            <span className="h-[2px] w-3.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
          </div>
        </div>
      </div>
    </div>
  );
};
