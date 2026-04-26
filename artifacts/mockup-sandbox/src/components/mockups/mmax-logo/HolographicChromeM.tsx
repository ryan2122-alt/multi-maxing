export function HolographicChromeM() {
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center"
      style={{
        background:
          "radial-gradient(ellipse at center, #0A0A12 0%, #000000 70%)",
      }}
    >
      <div className="relative">
        {/* Soft white aura */}
        <div
          aria-hidden
          className="absolute inset-0 flex items-center justify-center font-['Nunito'] font-black"
          style={{
            fontSize: "320px",
            lineHeight: 1,
            letterSpacing: "-0.04em",
            color: "transparent",
            textShadow:
              "0 0 30px rgba(255,255,255,0.55), 0 0 60px rgba(180,120,255,0.4), 0 0 90px rgba(80,180,255,0.25)",
          }}
        >
          M
        </div>

        {/* Holographic gradient fill */}
        <div
          className="font-['Nunito'] font-black select-none relative"
          style={{
            fontSize: "320px",
            lineHeight: 1,
            letterSpacing: "-0.04em",
            backgroundImage:
              "linear-gradient(135deg, #00E5A0 0%, #00C2FF 18%, #7A2DFF 38%, #FF2D9A 60%, #FF7A1A 82%, #FFD400 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            WebkitTextStroke: "1.5px rgba(255,255,255,0.6)",
            filter: "drop-shadow(0 0 12px rgba(255,255,255,0.35))",
          }}
        >
          M
        </div>

        {/* Diagonal sheen overlay */}
        <div
          aria-hidden
          className="absolute inset-0 font-['Nunito'] font-black select-none pointer-events-none"
          style={{
            fontSize: "320px",
            lineHeight: 1,
            letterSpacing: "-0.04em",
            backgroundImage:
              "linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.65) 48%, rgba(255,255,255,0.85) 52%, transparent 65%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            mixBlendMode: "screen",
            opacity: 0.7,
          }}
        >
          M
        </div>
      </div>
    </div>
  );
}
