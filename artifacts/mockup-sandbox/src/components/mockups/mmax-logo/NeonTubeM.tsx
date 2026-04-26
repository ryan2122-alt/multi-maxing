export function NeonTubeM() {
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center"
      style={{
        background:
          "radial-gradient(ellipse at center, #100018 0%, #000000 70%)",
      }}
    >
      <svg
        viewBox="0 0 400 400"
        width="400"
        height="400"
        style={{ overflow: "visible" }}
      >
        <defs>
          {/* Rainbow gradient for the halo */}
          <linearGradient id="rainbow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%"  stopColor="#00E5A0" />
            <stop offset="20%" stopColor="#00C2FF" />
            <stop offset="45%" stopColor="#7A2DFF" />
            <stop offset="70%" stopColor="#FF2D9A" />
            <stop offset="90%" stopColor="#FF7A1A" />
            <stop offset="100%" stopColor="#FFD400" />
          </linearGradient>

          {/* Soft outer rainbow glow */}
          <filter id="rainbowGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="14" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Inner white core glow */}
          <filter id="coreGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>

          {/* The M path - thick rounded strokes */}
          <symbol id="mpath" viewBox="0 0 400 400">
            <path
              d="M 70 320 L 70 110 Q 70 80 100 80 Q 122 80 134 102 L 200 230 L 266 102 Q 278 80 300 80 Q 330 80 330 110 L 330 320"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </symbol>
        </defs>

        {/* Rainbow halo (thick, blurred) */}
        <use
          href="#mpath"
          stroke="url(#rainbow)"
          strokeWidth="58"
          filter="url(#rainbowGlow)"
          opacity="0.95"
        />

        {/* White outer tube */}
        <use
          href="#mpath"
          stroke="#ffffff"
          strokeWidth="42"
          opacity="0.35"
          filter="url(#coreGlow)"
        />

        {/* White inner core */}
        <use href="#mpath" stroke="#ffffff" strokeWidth="22" />
      </svg>
    </div>
  );
}
