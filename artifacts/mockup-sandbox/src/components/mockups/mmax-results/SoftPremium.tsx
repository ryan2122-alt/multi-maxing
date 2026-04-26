import { ChevronLeft, Camera, Sparkles, ArrowRight, Lock } from "lucide-react";

const CATS = [
  { label: "Symmetry", score: 7.4, color: "#8B7FD9" },
  { label: "Jawline",  score: 6.1, color: "#E0A87E" },
  { label: "Skin",     score: 8.2, color: "#7FB89B" },
  { label: "Eyes",     score: 7.8, color: "#7FA3D9" },
  { label: "Hair",     score: 5.9, color: "#E0A87E" },
];

function Ring({ score }: { score: number }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 10) * c;
  return (
    <svg width="180" height="180" viewBox="0 0 180 180">
      <circle cx="90" cy="90" r={r} fill="none" stroke="#EDE6F9" strokeWidth="6" />
      <circle
        cx="90" cy="90" r={r}
        fill="none"
        stroke="url(#g)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        transform="rotate(-90 90 90)"
      />
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#7C7FE8" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function SoftPremium() {
  const score = 7.3;
  const ceiling = 8.8;
  return (
    <div className="min-h-screen bg-[#F7F4EF] font-['Inter'] antialiased text-[#2A2438]">
      <div className="h-11" />
      {/* Top bar */}
      <div className="px-5 flex items-center justify-between h-12">
        <button className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
          <ChevronLeft className="w-5 h-5 text-[#7C3AED]" strokeWidth={2} />
        </button>
        <div className="text-xs tracking-[0.2em] text-[#7C3AED]/70 font-semibold">M-MAX</div>
        <button className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
          <Camera className="w-4 h-4 text-[#7C3AED]" strokeWidth={2} />
        </button>
      </div>

      <div className="px-5 pt-6">
        {/* Hero card */}
        <div className="bg-white rounded-3xl p-7 shadow-[0_8px_30px_-12px_rgba(124,58,237,0.18)]">
          <div className="text-[11px] tracking-[0.2em] text-[#A78BFA] font-semibold mb-1">YOUR SCORE</div>
          <div className="text-[12px] text-[#A98DC9] mb-5">Mon, Apr 26 · scan complete</div>
          <div className="flex items-center gap-5">
            <div className="relative">
              <Ring score={score} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-[44px] font-light leading-none text-[#2A2438]">{score.toFixed(1)}</div>
                <div className="text-[11px] text-[#A98DC9] mt-1 tracking-wider">/ 10</div>
              </div>
            </div>
            <div className="flex-1">
              <div className="inline-flex items-center gap-1.5 bg-[#F0E9FB] text-[#7C3AED] text-[10px] font-semibold tracking-wider px-2.5 py-1 rounded-full mb-3">
                <Sparkles className="w-3 h-3" /> TOP 18%
              </div>
              <div className="text-[13px] text-[#544A6B] leading-relaxed">
                Above average. Close to elite with focused effort.
              </div>
            </div>
          </div>
        </div>

        {/* Ceiling */}
        <div className="mt-4 bg-gradient-to-br from-[#EDE6F9] to-[#F7EFE5] rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="w-3.5 h-3.5 text-[#7C3AED]" strokeWidth={2} />
            <div className="text-[11px] tracking-[0.2em] text-[#7C3AED] font-semibold">YOUR CEILING</div>
          </div>
          <div className="flex items-end gap-3">
            <div>
              <div className="text-[10px] text-[#A98DC9] tracking-wider mb-1">TODAY</div>
              <div className="text-3xl font-light text-[#2A2438]">{score.toFixed(1)}</div>
            </div>
            <ArrowRight className="w-4 h-4 mb-2 text-[#A78BFA]" />
            <div>
              <div className="text-[10px] text-[#D08C5C] tracking-wider mb-1">90 DAYS</div>
              <div className="text-3xl font-light text-[#D08C5C]">{ceiling.toFixed(1)}+</div>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="mt-6 mb-2 px-1 text-[11px] tracking-[0.2em] font-semibold text-[#A98DC9]">
          FACE ANALYSIS
        </div>
        <div className="bg-white rounded-3xl p-5 space-y-5 shadow-[0_4px_20px_-8px_rgba(124,58,237,0.1)]">
          {CATS.map((c, i) => (
            <div key={c.label}>
              <div className="flex items-center justify-between mb-2">
                <div className="text-[13px] text-[#2A2438]">{c.label}</div>
                <div className="text-[13px] tabular-nums text-[#544A6B]">{c.score.toFixed(1)}</div>
              </div>
              <div className="h-1.5 rounded-full bg-[#F0E9FB] overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${c.score * 10}%`, background: c.color }}
                />
              </div>
              {i < CATS.length - 1 && <div className="h-px" />}
            </div>
          ))}
        </div>

        {/* CTA */}
        <button className="mt-6 mb-8 w-full bg-[#2A2438] text-white rounded-full py-4 px-6 flex items-center justify-between shadow-[0_8px_24px_-8px_rgba(42,36,56,0.4)]">
          <div className="text-left">
            <div className="text-[13px] font-medium">Unlock 90-day plan</div>
            <div className="text-[10px] text-white/60 tracking-wider">CEILING SCORE · DAILY HABITS</div>
          </div>
          <div className="bg-[#A78BFA] text-[#2A2438] text-[12px] font-semibold rounded-full px-3 py-1">
            $5.99
          </div>
        </button>
      </div>
    </div>
  );
}
