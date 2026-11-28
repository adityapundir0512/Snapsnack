import React from 'react';
import { ConditionWarning } from '../../types/scoring';
import { AlertTriangle, AlertCircle, Info } from 'lucide-react';

interface HealthWarningCardProps {
  warnings: ConditionWarning[];
}

export const HealthWarningCard: React.FC<HealthWarningCardProps> = ({ warnings }) => {
  if (warnings.length === 0) return null;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-1.5 px-1">
        <AlertTriangle className="w-4 h-4 text-[#F26A0A]" />
        <h3 className="font-semibold text-[#F5F5F5] text-sm tracking-wide">
          Personalized Health Alerts ({warnings.length})
        </h3>
      </div>

      {warnings.map((w, idx) => {
        const isHigh = w.severity === 'high';
        return (
          <div
            key={idx}
            className={`rounded-[20px] p-3.5 border transition-all ${
              isHigh
                ? 'bg-[#2A1515] border-[#EF4444]/40 shadow-sm'
                : 'bg-[#2A2014] border-[#F59E0B]/35'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <div
                className={`p-1.5 rounded-xl shrink-0 mt-0.5 ${
                  isHigh ? 'bg-[#EF4444]/20 text-[#EF4444]' : 'bg-[#F59E0B]/20 text-[#F59E0B]'
                }`}
              >
                {isHigh ? <AlertCircle className="w-4 h-4" /> : <Info className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-[#F5F5F5] uppercase tracking-wider">
                    {w.title}
                  </h4>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      isHigh ? 'bg-[#EF4444]/25 text-[#FCA5A5]' : 'bg-[#F59E0B]/25 text-[#FDE68A]'
                    }`}
                  >
                    {w.condition}
                  </span>
                </div>
                <p className="text-xs text-[#E0D0D0] mt-1 leading-relaxed">
                  {w.message}
                </p>
                {w.triggerNutrientOrIngredient && (
                  <div className="mt-2 text-[11px] font-mono text-[#F26A0A] bg-[#101010]/60 px-2 py-0.5 rounded-md inline-block">
                    Trigger: {w.triggerNutrientOrIngredient}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
