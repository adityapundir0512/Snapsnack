import React from 'react';
import { SuitabilityStatus } from '../../types/scoring';

interface ScoreGaugeProps {
  score: number; // 1.0 to 10.0
  suitabilityStatus: SuitabilityStatus;
  size?: number;
  strokeWidth?: number;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score,
  suitabilityStatus,
  size = 140,
  strokeWidth = 10,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  // Score percentage from 0 to 100
  const normalizedScore = Math.max(1, Math.min(10, score));
  const progressPercent = ((normalizedScore - 1) / 9) * 100;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  // Color selection: Signature Orange (#F26A0A) as primary with status tints
  const getColor = () => {
    if (suitabilityStatus === 'Potential Dietary Conflict') return '#EF4444';
    if (normalizedScore >= 7.5) return '#F26A0A'; // SnapSnack Signature orange
    if (normalizedScore >= 5.5) return '#F59E0B'; // Amber
    return '#EF4444'; // Red
  };

  const strokeColor = getColor();

  return (
    <div className="relative flex items-center justify-center select-none" style={{ width: size, height: size }}>
      {/* Background ambient circular glow */}
      <div
        className="absolute rounded-full pointer-events-none opacity-30 blur-xl"
        style={{
          width: size * 0.7,
          height: size * 0.7,
          backgroundColor: strokeColor,
        }}
      />

      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#262626"
          strokeWidth={strokeWidth}
          fill="transparent"
        />

        {/* Foreground animated score arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-1000 ease-out"
        />
      </svg>

      {/* Numerical score centered inside */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="flex items-baseline">
          <span className="text-3xl font-extrabold tracking-tight text-[#F5F5F5] font-poppins">
            {normalizedScore.toFixed(1)}
          </span>
          <span className="text-sm font-medium text-[#929292] ml-0.5">/10</span>
        </div>
        <span className="text-[10px] uppercase tracking-wider font-semibold text-[#929292] mt-0.5">
          Health Score
        </span>
      </div>
    </div>
  );
};
