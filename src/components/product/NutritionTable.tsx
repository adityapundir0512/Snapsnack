import React, { useState } from 'react';
import { NutrientBreakdown } from '../../types/product';

interface NutritionTableProps {
  per100g: NutrientBreakdown;
  perServing?: NutrientBreakdown;
  servingSize?: string;
}

export const NutritionTable: React.FC<NutritionTableProps> = ({
  per100g,
  perServing,
  servingSize,
}) => {
  const [viewMode, setViewMode] = useState<'100g' | 'serving'>('100g');
  const hasServing = Boolean(perServing && perServing.calories > 0);

  const activeData = viewMode === 'serving' && hasServing ? perServing! : per100g;

  const rows = [
    { label: 'Energy / Calories', value: `${activeData.calories} kcal`, highlight: true },
    { label: 'Protein', value: `${activeData.protein}g`, highlight: activeData.protein >= 10 },
    { label: 'Carbohydrates', value: `${activeData.carbohydrates}g` },
    { label: '  • Total Sugar', value: `${activeData.totalSugar}g`, indent: true, warn: activeData.totalSugar > 15 },
    activeData.addedSugar !== undefined
      ? { label: '  • Added Sugar', value: `${activeData.addedSugar}g`, indent: true, warn: activeData.addedSugar > 8 }
      : null,
    { label: 'Total Fat', value: `${activeData.totalFat}g` },
    { label: '  • Saturated Fat', value: `${activeData.saturatedFat}g`, indent: true, warn: activeData.saturatedFat > 4 },
    activeData.transFat !== undefined && activeData.transFat > 0
      ? { label: '  • Trans Fat', value: `${activeData.transFat}g`, indent: true, warn: true }
      : null,
    { label: 'Dietary Fibre', value: activeData.fiber !== undefined ? `${activeData.fiber}g` : '—', good: (activeData.fiber || 0) >= 3 },
    { label: 'Sodium', value: `${activeData.sodium}mg`, warn: activeData.sodium > 400 },
    activeData.salt !== undefined
      ? { label: 'Salt Equivalent', value: `${activeData.salt}g` }
      : null,
  ].filter(Boolean) as { label: string; value: string; indent?: boolean; highlight?: boolean; warn?: boolean; good?: boolean }[];

  return (
    <div className="bg-[#1C1C1C] rounded-[22px] border border-[#2E2E2E] p-4 text-sm">
      {/* Table Header & Toggle */}
      <div className="flex items-center justify-between mb-3.5">
        <div>
          <h3 className="font-semibold text-[#F5F5F5] text-base">Nutrition Breakdown</h3>
          <span className="text-xs text-[#929292]">
            {viewMode === 'serving' && servingSize ? `Serving size: ${servingSize}` : 'Standard reference per 100g / 100ml'}
          </span>
        </div>

        {hasServing && (
          <div className="flex bg-[#121212] p-1 rounded-xl border border-[#2A2A2A] text-xs">
            <button
              onClick={() => setViewMode('100g')}
              className={`px-2.5 py-1 rounded-lg transition-colors font-medium ${
                viewMode === '100g'
                  ? 'bg-[#F26A0A] text-white shadow-sm'
                  : 'text-[#929292] hover:text-[#F5F5F5]'
              }`}
            >
              100g
            </button>
            <button
              onClick={() => setViewMode('serving')}
              className={`px-2.5 py-1 rounded-lg transition-colors font-medium ${
                viewMode === 'serving'
                  ? 'bg-[#F26A0A] text-white shadow-sm'
                  : 'text-[#929292] hover:text-[#F5F5F5]'
              }`}
            >
              Serving
            </button>
          </div>
        )}
      </div>

      {/* Rows */}
      <div className="divide-y divide-[#282828] text-xs">
        {rows.map((row, idx) => (
          <div
            key={idx}
            className={`flex justify-between items-center py-2.5 px-1 ${
              row.highlight ? 'font-semibold text-[#F5F5F5]' : 'text-[#CCCCCC]'
            }`}
          >
            <span className={`${row.indent ? 'pl-3 text-[#9E9E9E]' : ''}`}>
              {row.label}
            </span>
            <div className="flex items-center gap-1.5">
              <span
                className={`font-mono text-xs ${
                  row.warn
                    ? 'text-[#F87171] font-semibold'
                    : row.good
                    ? 'text-[#4ADE80] font-semibold'
                    : 'text-[#E5E5E5]'
                }`}
              >
                {row.value}
              </span>
              {row.warn && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" title="Higher than recommended" />
              )}
              {row.good && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" title="Beneficial amount" />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
