import React, { useState } from 'react';
import { IngredientHighlight } from '../../types/scoring';
import { ChevronDown, ChevronUp, AlertCircle, Info, Sparkles } from 'lucide-react';

interface IngredientChipsProps {
  ingredientsText?: string;
  ingredientsList: string[];
  highlights: IngredientHighlight[];
}

export const IngredientChips: React.FC<IngredientChipsProps> = ({
  ingredientsText,
  ingredientsList,
  highlights,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const getTagStyle = (type: IngredientHighlight['type']) => {
    switch (type) {
      case 'warning':
        return 'bg-[#EF4444]/15 border-[#EF4444]/40 text-[#FCA5A5]';
      case 'caution':
        return 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#FCD34D]';
      case 'positive':
        return 'bg-[#22C55E]/15 border-[#22C55E]/40 text-[#86EFAC]';
      case 'neutral':
      default:
        return 'bg-[#333333] border-[#444444] text-[#D1D5DB]';
    }
  };

  return (
    <div className="bg-[#1C1C1C] rounded-[22px] border border-[#2E2E2E] p-4 text-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#F5F5F5] text-base">Ingredient Analysis</h3>
        <span className="text-xs text-[#929292]">
          {ingredientsList.length > 0 ? `${ingredientsList.length} items parsed` : 'Product ingredients'}
        </span>
      </div>

      {/* Highlights / Tags */}
      {highlights.length > 0 && (
        <div className="mb-3.5">
          <span className="text-[11px] uppercase tracking-wider text-[#929292] font-semibold block mb-2">
            Identified Elements:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {highlights.map((h, i) => (
              <span
                key={i}
                title={h.reason}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${getTagStyle(
                  h.type
                )}`}
              >
                {h.type === 'warning' && <AlertCircle className="w-3 h-3 shrink-0" />}
                {h.type === 'positive' && <Sparkles className="w-3 h-3 shrink-0" />}
                {h.tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Full ingredient text with expand/collapse */}
      {ingredientsText ? (
        <div className="bg-[#141414] rounded-xl p-3 border border-[#262626]">
          <p
            className={`text-xs text-[#B5B5B5] leading-relaxed transition-all ${
              !isExpanded ? 'line-clamp-3' : ''
            }`}
          >
            {ingredientsText}
          </p>
          {ingredientsText.length > 120 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-1 text-xs text-[#F26A0A] font-medium mt-2 hover:underline"
            >
              {isExpanded ? (
                <>
                  Show Less <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Read Full Ingredients <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-2 text-xs text-[#888888] py-2 bg-[#141414] rounded-xl px-3 border border-[#262626]">
          <Info className="w-4 h-4 text-[#777]" />
          <span>Full ingredient text was not provided by manufacturer.</span>
        </div>
      )}
    </div>
  );
};
