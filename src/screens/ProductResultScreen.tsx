import React from 'react';
import { ProductData } from '../types/product';
import { HealthScoreResult } from '../types/scoring';
import { ScoreGauge } from '../components/common/ScoreGauge';
import { Badge } from '../components/common/Badge';
import { 
  ArrowLeft, Bookmark, Share2, ScanLine, ArrowRight, ShieldCheck, AlertTriangle 
} from 'lucide-react';

interface ProductResultScreenProps {
  product: ProductData;
  scoreResult: HealthScoreResult;
  isSaved: boolean;
  onBack: () => void;
  onSeeWhy: () => void;
  onToggleSave: () => void;
  onScanAnother: () => void;
}

export const ProductResultScreen: React.FC<ProductResultScreenProps> = ({
  product,
  scoreResult,
  isSaved,
  onBack,
  onSeeWhy,
  onToggleSave,
  onScanAnother,
}) => {
  const hasConflict = scoreResult.suitabilityStatus === 'Potential Dietary Conflict';

  return (
    <div className="flex-1 flex flex-col font-poppins bg-[#101010] text-[#F5F5F5] pb-6">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <button
          onClick={onBack}
          aria-label="Back"
          className="w-10 h-10 rounded-full bg-[#1C1C1C] border border-[#2E2E2E] flex items-center justify-center text-[#929292] hover:text-white transition-all active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <span className="text-xs font-semibold uppercase tracking-wider text-[#929292]">
          Health Assessment
        </span>

        <button
          onClick={onToggleSave}
          aria-label="Save Product"
          className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all active:scale-95 ${
            isSaved
              ? 'bg-[#F26A0A] border-[#F26A0A] text-white shadow-orange-glow-sm'
              : 'bg-[#1C1C1C] border-[#2E2E2E] text-[#929292] hover:text-white'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="px-5 space-y-5 flex-1 overflow-y-auto">
        {/* 8.1 PRODUCT HEADER */}
        <div className="bg-[#171717] rounded-[24px] border border-[#2A2A2A] p-4 flex items-center gap-4">
          <img
            src={product.imageUrl}
            alt={product.productName}
            className="w-20 h-20 object-cover rounded-2xl bg-black border border-[#333] shrink-0 shadow-md"
            onError={(e) => {
              (e.target as any).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=120&q=80';
            }}
          />

          <div className="flex-1 min-w-0">
            <span className="text-xs font-bold text-[#F26A0A] uppercase tracking-wider block truncate">
              {product.brand}
            </span>
            <h2 className="text-sm font-bold text-[#F5F5F5] leading-snug line-clamp-2 mt-0.5">
              {product.productName}
            </h2>
            <div className="flex items-center gap-2 mt-1.5 text-[11px] text-[#888]">
              <span className="truncate">{product.category || 'Packaged Food'}</span>
              <span>•</span>
              <span className="font-mono text-[10px]">{product.barcode}</span>
            </div>
          </div>
        </div>

        {/* 8.2 HEALTH SCORE CARD (Central Component) */}
        <div className="relative rounded-[28px] bg-gradient-to-b from-[#1F1F1F] to-[#151515] border border-[#2E2E2E] p-6 shadow-card-depth flex flex-col items-center text-center">
          {/* Circular Score Gauge */}
          <div className="my-2">
            <ScoreGauge
              score={scoreResult.overallScore}
              suitabilityStatus={scoreResult.suitabilityStatus}
              size={150}
              strokeWidth={11}
            />
          </div>

          {/* 8.3 Product Suitability Badge */}
          <div className="mt-3 mb-2">
            <Badge status={scoreResult.suitabilityStatus} size="lg" />
          </div>

          {/* Personalized Interpretation Summary */}
          <p className="text-xs text-[#CCCCCC] font-medium max-w-[280px] leading-relaxed">
            "{scoreResult.suitabilitySummary}"
          </p>

          {/* Short personalized bullet explanations from actual data */}
          <div className="w-full mt-5 pt-4 border-t border-[#292929] space-y-2 text-left">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#888] block px-1">
              Top Findings For You:
            </span>
            {scoreResult.keyReasons.slice(0, 3).map((reason, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-[#D1D1D1]">
                <div className="w-1.5 h-1.5 rounded-full bg-[#F26A0A] mt-1.5 shrink-0" />
                <span className="leading-relaxed">{reason}</span>
              </div>
            ))}
          </div>

          {/* Condition Warning Alert if applicable */}
          {scoreResult.conditionWarnings.length > 0 && (
            <div className="w-full mt-4 p-3 rounded-2xl bg-[#2A1515] border border-[#EF4444]/40 flex items-start gap-2.5 text-left">
              <AlertTriangle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
              <div>
                <span className="text-[11px] font-bold text-[#FCA5A5] block">
                  {scoreResult.conditionWarnings[0].title}
                </span>
                <p className="text-[11px] text-[#E0B5B5] mt-0.5 leading-relaxed">
                  {scoreResult.conditionWarnings[0].message}
                </p>
              </div>
            </div>
          )}

          {/* 8.4 SEE WHY PROMINENT BUTTON */}
          <button
            onClick={onSeeWhy}
            className="w-full mt-6 py-3.5 rounded-btn bg-[#242424] hover:bg-[#2C2C2C] border border-[#383838] hover:border-[#F26A0A]/50 text-[#F5F5F5] font-semibold text-xs tracking-wide flex items-center justify-center gap-2 active:scale-98 transition-all"
          >
            <span>See Why (Detailed Breakdown)</span>
            <ArrowRight className="w-4 h-4 text-[#F26A0A]" />
          </button>
        </div>

        {/* Scan Another Action */}
        <button
          onClick={onScanAnother}
          className="w-full py-3.5 rounded-btn bg-gradient-to-r from-[#F26A0A] to-[#D45604] hover:from-[#FF781E] hover:to-[#E55F06] text-white font-bold text-xs tracking-wide shadow-orange-glow flex items-center justify-center gap-2 active:scale-98 transition-all"
        >
          <ScanLine className="w-4 h-4" />
          <span>Scan Another Food Item</span>
        </button>
      </div>
    </div>
  );
};
