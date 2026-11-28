import React from 'react';
import { Sparkles, ArrowRight, ShieldCheck, HelpCircle } from 'lucide-react';

interface AlternativesCardProps {
  isSuitable: boolean;
  frequencyTip: string;
  watchOutFor: string[];
  healthierAlternatives: string[];
}

export const AlternativesCard: React.FC<AlternativesCardProps> = ({
  isSuitable,
  frequencyTip,
  watchOutFor,
  healthierAlternatives,
}) => {
  return (
    <div className="bg-[#1C1C1C] rounded-[22px] border border-[#2E2E2E] p-4 text-xs space-y-3.5">
      {/* Frequency & Suitability Summary */}
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-[#F26A0A]/15 text-[#F26A0A] shrink-0 mt-0.5">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-semibold text-[#F5F5F5] text-sm">
            Dietary Recommendation
          </h4>
          <p className="text-[#C4C4C4] mt-0.5 leading-relaxed">
            {frequencyTip}
          </p>
        </div>
      </div>

      {/* Watch out for list */}
      {watchOutFor.length > 0 && (
        <div className="bg-[#141414] rounded-xl p-3 border border-[#262626]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#929292] block mb-1.5">
            Keep in Mind:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {watchOutFor.map((item, idx) => (
              <span
                key={idx}
                className="bg-[#242424] text-[#E0E0E0] px-2 py-0.5 rounded-md text-[11px] border border-[#333]"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Healthier Alternatives */}
      {healthierAlternatives.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 mb-2 text-[#F26A0A] font-semibold text-xs tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Healthier Whole-Food Alternatives</span>
          </div>
          <div className="space-y-1.5">
            {healthierAlternatives.map((alt, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#222222] border border-[#2D2D2D] text-[#ECECEC] hover:border-[#F26A0A]/40 transition-colors"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-[#F26A0A] shrink-0" />
                <span className="flex-1 font-medium text-xs">{alt}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="pt-2 border-t border-[#2A2A2A] text-[10px] text-[#7E7E7E] leading-normal flex items-start gap-1.5">
        <HelpCircle className="w-3.5 h-3.5 shrink-0 text-[#666] mt-0.5" />
        <p>
          This score is an informational estimate based on available product facts and your voluntary health profile. It is not medical advice or a safety guarantee.
        </p>
      </div>
    </div>
  );
};
