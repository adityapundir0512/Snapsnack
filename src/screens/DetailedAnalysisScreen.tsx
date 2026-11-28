import React from 'react';
import { ProductData } from '../types/product';
import { HealthScoreResult } from '../types/scoring';
import { NutritionTable } from '../components/product/NutritionTable';
import { IngredientChips } from '../components/product/IngredientChips';
import { HealthWarningCard } from '../components/product/HealthWarningCard';
import { AlternativesCard } from '../components/product/AlternativesCard';
import { Badge } from '../components/common/Badge';
import { ArrowLeft, Sparkles, HelpCircle, ShieldCheck } from 'lucide-react';

interface DetailedAnalysisScreenProps {
  product: ProductData;
  scoreResult: HealthScoreResult;
  onBack: () => void;
}

export const DetailedAnalysisScreen: React.FC<DetailedAnalysisScreenProps> = ({
  product,
  scoreResult,
  onBack,
}) => {
  return (
    <div className="flex-1 flex flex-col font-poppins bg-[#101010] text-[#F5F5F5] pb-8">
      {/* Top Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3 sticky top-0 bg-[#101010]/95 backdrop-blur-md z-30 border-b border-[#202020]">
        <button
          onClick={onBack}
          aria-label="Back"
          className="w-10 h-10 rounded-full bg-[#1C1C1C] border border-[#2E2E2E] flex items-center justify-center text-[#929292] hover:text-white transition-all active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="text-center">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#F26A0A] block">
            Nutritional Diagnostics
          </span>
          <h2 className="text-xs font-bold text-[#F5F5F5] truncate max-w-[200px]">
            {product.productName}
          </h2>
        </div>

        <div className="w-10 h-10 flex items-center justify-center font-mono text-xs font-bold text-[#F26A0A] bg-[#1C1C1C] rounded-full border border-[#2E2E2E]">
          {scoreResult.overallScore.toFixed(1)}
        </div>
      </div>

      <div className="px-5 space-y-4 pt-4 flex-1 overflow-y-auto">
        {/* 9.1 WHY THIS SCORE? CARD */}
        <div className="bg-[#1C1C1C] rounded-[22px] border border-[#2E2E2E] p-4 text-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#F26A0A]/15 text-[#F26A0A] flex items-center justify-center font-bold text-xs">
                ?
              </div>
              <h3 className="font-bold text-[#F5F5F5] text-sm">
                Why {scoreResult.overallScore.toFixed(1)} / 10?
              </h3>
            </div>
            <Badge status={scoreResult.suitabilityStatus} size="sm" />
          </div>

          <div className="space-y-2 pt-1 text-[#CCCCCC]">
            {scoreResult.keyReasons.map((reason, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#F26A0A] mt-1.5 shrink-0" />
                <p className="leading-relaxed">{reason}</p>
              </div>
            ))}
          </div>

          {/* Scoring architecture explanation note */}
          <div className="pt-2 border-t border-[#282828] text-[11px] text-[#888] flex items-center justify-between">
            <span>Base Nutrition: <strong className="text-white">{scoreResult.baseNutritionScore.toFixed(1)}</strong></span>
            {scoreResult.personalizationAdjustment !== 0 && (
              <span className="text-[#F87171]">Personal Adjustment: {scoreResult.personalizationAdjustment.toFixed(1)}</span>
            )}
            <span className="text-[10px] font-mono">Engine {scoreResult.scoringVersion}</span>
          </div>
        </div>

        {/* 9.4 PERSONALIZED HEALTH WARNINGS (if any) */}
        {scoreResult.conditionWarnings.length > 0 && (
          <HealthWarningCard warnings={scoreResult.conditionWarnings} />
        )}

        {/* 9.2 NUTRITION BREAKDOWN TABLE */}
        <NutritionTable
          per100g={product.nutrientsPer100g}
          perServing={product.nutrientsPerServing}
          servingSize={product.servingSize}
        />

        {/* 9.3 INGREDIENT ANALYSIS */}
        <IngredientChips
          ingredientsText={product.ingredientsText}
          ingredientsList={product.ingredientsList}
          highlights={scoreResult.ingredientHighlights}
        />

        {/* 9.5 RECOMMENDATIONS & HEALTHIER ALTERNATIVES */}
        <AlternativesCard
          isSuitable={scoreResult.recommendations.isSuitable}
          frequencyTip={scoreResult.recommendations.frequencyTip}
          watchOutFor={scoreResult.recommendations.watchOutFor}
          healthierAlternatives={scoreResult.recommendations.healthierAlternatives}
        />
      </div>
    </div>
  );
};
