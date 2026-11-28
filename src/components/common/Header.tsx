import React from 'react';
import { UserProfile } from '../../types/user';
import { Sparkles, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  user: UserProfile | null;
  onProfileClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, onProfileClick }) => {
  const firstName = user?.name ? user.name.split(' ')[0] : 'Friend';
  const hasConditions = (user?.medicalConditions?.length || 0) > 0 || (user?.allergies?.length || 0) > 0;

  return (
    <div className="flex items-center justify-between px-5 pt-5 pb-3">
      <div>
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#F26A0A] tracking-wide mb-0.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>FOOD HEALTH INTELLIGENCE</span>
        </div>
        <h1 className="text-2xl font-bold text-[#F5F5F5] tracking-tight">
          Hey, {firstName}
        </h1>
        <p className="text-xs text-[#929292] font-normal mt-0.5">
          Make smarter food choices.
        </p>
      </div>

      <button
        onClick={onProfileClick}
        aria-label="Profile and Settings"
        className="relative group p-0.5 rounded-full transition-transform active:scale-95"
      >
        <div className="w-11 h-11 rounded-full bg-[#1C1C1C] border border-[#303030] group-hover:border-[#F26A0A] transition-colors flex items-center justify-center overflow-hidden shadow-md">
          <span className="text-sm font-bold text-[#F5F5F5]">
            {firstName.charAt(0).toUpperCase()}
          </span>
        </div>
        {hasConditions && (
          <span 
            title="Personalized Health Profile Active"
            className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-[#F26A0A] rounded-full border-2 border-[#101010] flex items-center justify-center text-[9px] text-white"
          >
            <ShieldCheck className="w-2.5 h-2.5" />
          </span>
        )}
      </button>
    </div>
  );
};
