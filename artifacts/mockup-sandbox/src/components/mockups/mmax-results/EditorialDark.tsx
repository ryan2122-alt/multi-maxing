import { ChevronLeft, MoreHorizontal, ArrowUpRight } from "lucide-react";

const CATS = [
  { label: "Symmetry", score: 7.4 },
  { label: "Jawline",  score: 6.1 },
  { label: "Skin",     score: 8.2 },
  { label: "Eyes",     score: 7.8 },
  { label: "Hair",     score: 5.9 },
];

const WEAK = [
  { num: "01", label: "Hair",    score: 5.9, fix: "Texture spray and a modern haircut shape." },
  { num: "02", label: "Jawline", score: 6.1, fix: "Daily mewing. Reduce sodium for less puffiness." },
];

export function EditorialDark() {
  const score = 7.3;
  const ceiling = 8.8;
  return (
    <div className="min-h-screen bg-[#0E0E10] text-[#E8E5DC] antialiased">
      <div className="h-11" />

      {/* Top bar */}
      <div className="px-5 flex items-center justify-between h-12 border-b border-white/[0.06]">
        <button className="w-9 h-9 -ml-2 flex items-center justify-center">
          <ChevronLeft className="w-5 h-5 text-[#E8E5DC]/70" strokeWidth={1.5} />
        </button>
        <div className="font-['Playfair_Display'] italic text-base text-[#E8E5DC]">M—Max</div>
        <button className="w-9 h-9 -mr-2 flex items-center justify-center">
          <MoreHorizontal className="w-5 h-5 text-[#E8E5DC]/70" strokeWidth={1.5} />
        </button>
      </div>

      {/* Issue header */}
      <div className="px-6 pt-7 pb-2 flex items-baseline justify-between text-[10px] tracking-[0.3em] text-[#E8E5DC]/40 uppercase">
        <div>Vol. 04 · Analysis</div>
        <div>26.04.26</div>
      </div>

      {/* Headline */}
      <div className="px-6 pt-3 pb-8">
        <div className="font-['Playfair_Display'] text-[44px] leading-[1.05] tracking-tight text-[#E8E5DC]">
          A face<br/>
          in <span className="italic text-[#C9B58A]">progress.</span>
        </div>
        <div className="mt-5 text-[13px] text-[#A8A399] leading-relaxed max-w-[28ch]">
          Above average — within reach of elite with focused effort over ninety days.
        </div>
      </div>

      {/* Score grid */}
      <div className="border-t border-white/[0.08] grid grid-cols-2">
        <div className="p-6 border-r border-white/[0.08]">
          <div className="text-[9px] tracking-[0.3em] text-[#E8E5DC]/40 mb-3">CURRENT</div>
          <div className="flex items-baseline gap-1">
            <div className="font-['Playfair_Display'] text-[56px] leading-none">{score.toFixed(1)}</div>
            <div className="text-[#E8E5DC]/40 text-sm">/10</div>
          </div>
          <div className="mt-3 text-[11px] tracking-[0.2em] text-[#C9B58A]">TOP 18%</div>
        </div>
        <div className="p-6 bg-white/[0.02]">
          <div className="text-[9px] tracking-[0.3em] text-[#C9B58A]/70 mb-3 flex items-center gap-1">
            CEILING <ArrowUpRight className="w-2.5 h-2.5" />
          </div>
          <div className="flex items-baseline gap-1">
            <div className="font-['Playfair_Display'] text-[56px] leading-none text-[#C9B58A]">{ceiling.toFixed(1)}</div>
            <div className="text-[#C9B58A]/40 text-sm">/10</div>
          </div>
          <div className="mt-3 text-[11px] tracking-[0.2em] text-[#E8E5DC]/40">IN 90 DAYS</div>
        </div>
      </div>

      {/* Section: Analysis */}
      <div className="border-t border-white/[0.08] px-6 pt-8 pb-2">
        <div className="flex items-center justify-between pb-4 mb-3 border-b border-white/[0.08]">
          <div className="text-[10px] tracking-[0.3em] text-[#E8E5DC]/40">§ FACE ANALYSIS</div>
          <div className="text-[10px] tracking-[0.2em] text-[#E8E5DC]/30">FIVE PILLARS</div>
        </div>
        <div className="divide-y divide-white/[0.06]">
          {CATS.map((c) => (
            <div key={c.label} className="py-3.5 flex items-center justify-between">
              <div className="text-[14px] text-[#E8E5DC]">{c.label}</div>
              <div className="flex items-center gap-3">
                <div className="w-20 h-px bg-white/[0.08] relative">
                  <div
                    className="absolute inset-y-0 left-0 h-px bg-[#C9B58A]"
                    style={{ width: `${c.score * 10}%` }}
                  />
                </div>
                <div className="font-['Playfair_Display'] text-[18px] tabular-nums text-[#E8E5DC] w-9 text-right">
                  {c.score.toFixed(1)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section: Focus */}
      <div className="border-t border-white/[0.08] px-6 pt-8 pb-2 mt-6">
        <div className="text-[10px] tracking-[0.3em] text-[#E8E5DC]/40 pb-4 mb-2 border-b border-white/[0.08]">
          § FOCUS AREAS
        </div>
        {WEAK.map((w) => (
          <div key={w.label} className="py-5 border-b border-white/[0.06] flex gap-5">
            <div className="font-['Playfair_Display'] italic text-[#C9B58A] text-xl leading-none pt-0.5">
              {w.num}
            </div>
            <div className="flex-1">
              <div className="flex items-baseline justify-between mb-2">
                <div className="text-[15px] text-[#E8E5DC] tracking-wide">{w.label}</div>
                <div className="text-[12px] text-[#E8E5DC]/40 tabular-nums">{w.score.toFixed(1)}/10</div>
              </div>
              <div className="text-[13px] text-[#A8A399] leading-relaxed font-['Playfair_Display'] italic">
                {w.fix}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="border-t border-white/[0.08] mt-6 px-6 py-8">
        <div className="text-[10px] tracking-[0.3em] text-[#C9B58A]/70 mb-3">§ FULL POTENTIAL</div>
        <div className="font-['Playfair_Display'] text-[26px] leading-tight text-[#E8E5DC] mb-5">
          See your ninety-day<br/>roadmap to elite.
        </div>
        <button className="w-full border border-[#C9B58A]/40 text-[#C9B58A] py-4 px-6 flex items-center justify-between hover:bg-[#C9B58A]/5 transition">
          <span className="text-[12px] tracking-[0.2em]">UNLOCK · $5.99</span>
          <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
        </button>
        <div className="text-[10px] text-[#E8E5DC]/30 text-center mt-4 tracking-wider">
          ONE-TIME · NO SUBSCRIPTION
        </div>
      </div>

      <div className="h-8" />
    </div>
  );
}
