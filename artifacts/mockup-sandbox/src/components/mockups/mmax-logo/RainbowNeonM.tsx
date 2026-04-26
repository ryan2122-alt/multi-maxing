export function RainbowNeonM() {
  const shadows = [
    "0 0 6px #ffffff",
    "0 0 14px #ffffff",
    "-22px -10px 28px #00E5A0",
    "-26px 4px 32px #00C2FF",
    "20px -10px 30px #2D7BFF",
    "26px 8px 34px #B345FF",
    "16px 24px 32px #FF2D9A",
    "-14px 26px 32px #FF7A1A",
    "0 28px 30px #FFD400",
  ].join(", ");

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center bg-black"
      style={{
        background:
          "radial-gradient(ellipse at center, #110015 0%, #000000 70%)",
      }}
    >
      <div
        className="font-['Nunito'] font-black select-none"
        style={{
          fontSize: "320px",
          lineHeight: 1,
          color: "#ffffff",
          letterSpacing: "-0.04em",
          textShadow: shadows,
          fontStretch: "expanded",
        }}
      >
        M
      </div>
    </div>
  );
}
