import { ChevronLeft, RefreshCw, ArrowUpRight, Lock, Zap } from "lucide-react";

const CATS = [
  { label: "Symmetry", score: 7.4 },
  { label: "Jawline",  score: 6.1 },
  { label: "Skin",     score: 8.2 },
  { label: "Eyes",     score: 7.8 },
  { label: "Hair",     score: 5.9 },
];

const WEAK = [
  { label: "Hair",    score: 5.9, fix: "Texture spray + a modern haircut" },
  { label: "Jawline", score: 6.1, fix: "Mew daily + cut sodium intake" },
];

function Bar({ score }: { score: number }) {
  return (
    <div className="h-px w-full bg-white/10 relative">
      <div
        className="h-px bg-white absolute inset-y-0 left-0"
        style={{ width: `${score * 10}%` }}
      />
    </div>
  );
}

export function MinimalMono() {
  const score = 7.3;
  const ceiling = 8.8;
  return (
    <div className="min-h-screen bg-black text-white font-['Inter'] antialiased">
      {/* Status bar */}
      <div className="h-11" />

      {/* Top bar */}
      <div className="px-6 flex items-center justify-between h-12">
        <button className="w-9 h-9 -ml-2 flex items-center justify-center text-white/70">
          <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
        </button>
        <div className="text-[10px] tracking-[0.3em] text-white/50 font-medium">M—MAX</div>
        <button className="w-9 h-9 -mr-2 flex items-center justify-center text-white/70">
          <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* Hero */}
      <div className="px-8 pt-10 pb-12">
        <div className="text-[11px] tracking-[0.25em] text-white/40 mb-2">ANALYSIS · MON, APR 26</div>
        <div className="flex items-end gap-3 mb-6">
          <div className="text-[88px] leading-none font-light tracking-tight">{score.toFixed(1)}</div>
          <div className="pb-3 text-white/40 text-base">/ 10</div>
        </div>
        <div className="text-[13px] text-white/60 leading-relaxed">
          Above average — close to elite with focused effort.
        </div>

        <div className="mt-8 flex items-center gap-3 text-[11px]">
          <span className="px-2.5 py-1 border border-white/15 rounded-full text-white/70 tracking-wider">TOP 18%</span>
          <span className="text-white/30">·</span>
          <span className="text-white/50 tracking-wider">+45 XP</span>
        </div>
      </div>

      <div className="h-px bg-white/[0.06] mx-6" />

      {/* Potential */}
      <div className="px-8 py-8">
        <div className="flex items-center justify-between mb-3">
          <div className="text-[11px] tracking-[0.25em] text-white/40">CEILING</div>
          <Lock className="w-3 h-3 text-white/30" strokeWidth={1.5} />
        </div>
        <div className="flex items-baseline gap-3">
          <div className="text-4xl font-light text-white/30">{score.toFixed(1)}</div>
          <ArrowUpRight className="w-4 h-4 text-white/40" strokeWidth={1.5} />
          <div className="text-4xl font-light text-white">{ceiling.toFixed(1)}</div>
          <div className="text-white/30 text-sm">in 90 days</div>
        </div>
      </div>

      <div className="h-px bg-white/[0.06] mx-6" />

      {/* Categories */}
      <div className="px-8 pt-10 pb-2">
        <div className="text-[11px] tracking-[0.25em] text-white/40 mb-6">FACE ANALYSIS</div>
        <div className="space-y-7">
          {CATS.map((c) => (
            <div key={c.label}>
              <div className="flex items-baseline justify-between mb-3">
                <div className="text-sm text-white/90">{c.label}</div>
                <div className="text-sm tabular-nums text-white/60">{c.score.toFixed(1)}</div>
              </div>
              <Bar score={c.score} />
            </div>
          ))}
        </div>
      </div>

      <div className="h-px bg-white/[0.06] mx-6 mt-12" />

      {/* Weak points */}
      <div className="px-8 pt-10 pb-2">
        <div className="text-[11px] tracking-[0.25em] text-white/40 mb-6">FOCUS AREAS</div>
        <div className="space-y-5">
          {WEAK.map((w) => (
            <div key={w.label} className="flex gap-4">
              <div className="text-2xl font-light tabular-nums text-white/40 w-10">{w.score.toFixed(1)}</div>
              <div className="flex-1">
                <div className="text-sm text-white mb-1">{w.label}</div>
                <div className="text-[12px] text-white/50 leading-relaxed">{w.fix}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="px-6 pt-12 pb-12">
        <button className="w-full bg-white text-black rounded-full py-4 px-6 flex items-center justify-between">
          <span className="text-[13px] font-medium tracking-wide">Unlock 90-day plan</span>
          <span className="text-[12px] text-black/60">$5.99</span>
        </button>
        <div className="text-center text-[10px] text-white/30 mt-4 tracking-wider">
          ONE-TIME PAYMENT · NO SUBSCRIPTION
        </div>
      </div>
    </div>
  );
}
