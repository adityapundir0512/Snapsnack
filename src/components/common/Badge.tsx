import React from 'react';
import { SuitabilityStatus } from '../../types/scoring';
import { CheckCircle2, AlertTriangle, AlertCircle, HelpCircle } from 'lucide-react';

interface BadgeProps {
  status: SuitabilityStatus;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({ status, size = 'md', showIcon = true }) => {
  const getBadgeStyle = () => {
    switch (status) {
      case 'Good Fit':
        return {
          bg: 'bg-[#22C55E]/10 border-[#22C55E]/30 text-[#4ADE80]',
          icon: CheckCircle2,
          dot: 'bg-[#22C55E]',
        };
      case 'Moderate Fit':
        return {
          bg: 'bg-[#F59E0B]/10 border-[#F59E0B]/30 text-[#FBBF24]',
          icon: AlertTriangle,
          dot: 'bg-[#F59E0B]',
        };
      case 'Not a Great Fit':
        return {
          bg: 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#F87171]',
          icon: AlertCircle,
          dot: 'bg-[#EF4444]',
        };
      case 'Potential Dietary Conflict':
        return {
          bg: 'bg-[#DC2626]/20 border-[#EF4444]/50 text-[#FCA5A5]',
          icon: AlertTriangle,
          dot: 'bg-[#EF4444]',
        };
      case 'Insufficient Information':
      default:
        return {
          bg: 'bg-[#6B7280]/15 border-[#6B7280]/30 text-[#D1D5DB]',
          icon: HelpCircle,
          dot: 'bg-[#9CA3AF]',
        };
    }
  };

  const style = getBadgeStyle();
  const Icon = style.icon;

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-medium',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-semibold',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${style.bg} ${sizeClasses[size]} transition-all tracking-wide`}
    >
      {showIcon && <Icon className={`${iconSizes[size]} shrink-0`} />}
      <span>{status}</span>
    </span>
  );
};
