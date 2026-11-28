import React from 'react';
import { Home, History, Bookmark, User } from 'lucide-react';

export type NavTab = 'home' | 'history' | 'saved' | 'profile';

interface BottomNavProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  savedCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onTabChange,
  savedCount = 0,
}) => {
  const tabs = [
    { id: 'home' as NavTab, label: 'Home', icon: Home },
    { id: 'history' as NavTab, label: 'History', icon: History },
    { id: 'saved' as NavTab, label: 'Saved', icon: Bookmark, badge: savedCount > 0 ? savedCount : null },
    { id: 'profile' as NavTab, label: 'Profile', icon: User },
  ];

  return (
    <nav 
      aria-label="Main Navigation"
      className="sticky bottom-0 left-0 right-0 z-40 px-4 py-2.5 bg-[#141414]/90 backdrop-blur-xl border-t border-[#262626]"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {tabs.map((tab) => {
          const isActive = currentTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-200 relative ${
                isActive
                  ? 'text-[#F26A0A]'
                  : 'text-[#929292] hover:text-[#D4D4D4]'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-transform duration-200 ${
                    isActive ? 'scale-110 stroke-[2.4]' : 'stroke-[1.8]'
                  }`}
                />
                {tab.badge && (
                  <span className="absolute -top-1.5 -right-2 bg-[#F26A0A] text-white text-[9px] font-bold px-1 rounded-full min-w-3.5 h-3.5 flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[11px] mt-1 tracking-tight font-medium ${
                  isActive ? 'text-[#F26A0A] font-semibold' : 'text-[#888888]'
                }`}
              >
                {tab.label}
              </span>

              {/* Active glow indicator */}
              {isActive && (
                <span className="absolute -bottom-1 w-1.5 h-1.5 rounded-full bg-[#F26A0A] shadow-[0_0_8px_#F26A0A]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
