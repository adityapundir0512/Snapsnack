import React from 'react';
import { UserProfile } from '../types/user';
import { ScanHistoryItem } from '../types/scoring';
import { Header } from '../components/common/Header';
import { Badge } from '../components/common/Badge';
import { 
  ScanLine, ArrowRight, ShieldCheck, Bookmark, History, Sparkles, ChevronRight 
} from 'lucide-react';

interface HomeScreenProps {
  user: UserProfile | null;
  recentScans: ScanHistoryItem[];
  savedCount: number;
  onScanClick: () => void;
  onProductClick: (item: ScanHistoryItem) => void;
  onProfileClick: () => void;
  onViewAllHistory: () => void;
  onViewSaved: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  user,
  recentScans,
  savedCount,
  onScanClick,
  onProductClick,
  onProfileClick,
  onViewAllHistory,
  onViewSaved,
}) => {
  // Compute daily stats
  const todayScans = recentScans.filter((s) => {
    const scanDate = new Date(s.scannedAt).toDateString();
    const today = new Date().toDateString();
    return scanDate === today;
  });

  const goodFitsCount = recentScans.filter((s) => s.scoreResult.suitabilityStatus === 'Good Fit').length;
  const conflictsCount = recentScans.filter(
    (s) => s.scoreResult.suitabilityStatus === 'Potential Dietary Conflict' || s.scoreResult.suitabilityStatus === 'Not a Great Fit'
  ).length;

  const conditionsList = user?.medicalConditions?.filter(c => c !== 'None') || [];

  return (
    <div className="flex-1 flex flex-col font-poppins pb-6 bg-[#101010]">
      {/* Header */}
      <Header user={user} onProfileClick={onProfileClick} />

      <div className="px-5 space-y-5 flex-1">
        {/* Active Health Profile Banner */}
        <div 
          onClick={onProfileClick}
          className="bg-[#1A1816] rounded-2xl p-3 border border-[#F26A0A]/20 flex items-center justify-between cursor-pointer hover:border-[#F26A0A]/40 transition-all active:scale-98"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#F26A0A]/15 text-[#F26A0A] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-[#F5F5F5]">Health Profile Active</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
              </div>
              <p className="text-[11px] text-[#929292] truncate max-w-[240px]">
                {conditionsList.length > 0
                  ? conditionsList.join(', ')
                  : 'Standard baseline • Tap to customize'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#888]" />
        </div>

        {/* 5.2 MAIN SCANNER CARD (Hero Component) */}
        <div className="relative rounded-[26px] bg-gradient-to-b from-[#202020] to-[#171717] border border-[#2E2E2E] p-6 shadow-card-depth overflow-hidden group">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-44 h-44 bg-[#F26A0A] opacity-10 blur-3xl pointer-events-none rounded-full" />
          
          <div className="relative z-10">
            {/* Top Tag & Minimal Scanner Icon */}
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#101010]/80 border border-[#333] text-[10px] font-semibold text-[#F26A0A] uppercase tracking-wider">
                <Sparkles className="w-3 h-3" />
                Personalized Barcode Scanner
              </span>

              {/* Minimal Barcode Graphic */}
              <div className="flex items-center gap-0.5 opacity-60">
                <div className="w-0.5 h-6 bg-white" />
                <div className="w-1 h-6 bg-white" />
                <div className="w-0.5 h-6 bg-white" />
                <div className="w-1.5 h-6 bg-white" />
                <div className="w-0.5 h-6 bg-white" />
                <div className="w-1 h-6 bg-white" />
              </div>
            </div>

            {/* Heading & Subtitle */}
            <h2 className="text-xl font-extrabold text-[#F5F5F5] tracking-tight leading-tight mb-2">
              Know What You're Eating.
            </h2>
            <p className="text-xs text-[#A8A8A8] leading-relaxed mb-6 max-w-[280px]">
              Scan any packaged food to discover how it fits your health profile in seconds.
            </p>

            {/* Prominent Orange Button */}
            <button
              onClick={onScanClick}
              className="w-full py-4 rounded-btn bg-gradient-to-r from-[#F26A0A] to-[#D45604] hover:from-[#FF781E] hover:to-[#E55F06] text-white font-bold text-sm tracking-wide shadow-orange-glow flex items-center justify-center gap-2.5 active:scale-98 transition-all"
            >
              <ScanLine className="w-5 h-5 stroke-[2.5]" />
              <span>Scan a Product</span>
            </button>
          </div>
        </div>

        {/* 5.4 Daily Scanning Statistics */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-[#171717] rounded-2xl border border-[#262626] p-3 text-center">
            <span className="text-base font-bold text-[#F5F5F5] block">
              {recentScans.length}
            </span>
            <span className="text-[10px] uppercase font-semibold text-[#888] tracking-wider mt-0.5 block">
              Total Scans
            </span>
          </div>

          <div className="bg-[#171717] rounded-2xl border border-[#262626] p-3 text-center">
            <span className="text-base font-bold text-[#4ADE80] block">
              {goodFitsCount}
            </span>
            <span className="text-[10px] uppercase font-semibold text-[#888] tracking-wider mt-0.5 block">
              Good Fits
            </span>
          </div>

          <div className="bg-[#171717] rounded-2xl border border-[#262626] p-3 text-center">
            <span className="text-base font-bold text-[#F87171] block">
              {conflictsCount}
            </span>
            <span className="text-[10px] uppercase font-semibold text-[#888] tracking-wider mt-0.5 block">
              To Watch
            </span>
          </div>
        </div>

        {/* 5.3 RECENT SCANS */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#F26A0A]" />
              <h3 className="font-bold text-[#F5F5F5] text-sm tracking-tight">
                Recent Scans
              </h3>
            </div>
            {recentScans.length > 0 && (
              <button
                onClick={onViewAllHistory}
                className="text-xs text-[#F26A0A] font-semibold flex items-center gap-1 hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {recentScans.length === 0 ? (
            <div className="bg-[#171717] rounded-2xl border border-[#262626] p-6 text-center">
              <div className="w-10 h-10 rounded-full bg-[#202020] text-[#777] flex items-center justify-center mx-auto mb-2">
                <ScanLine className="w-5 h-5" />
              </div>
              <p className="text-xs font-medium text-[#C5C5C5]">No scans yet</p>
              <p className="text-[11px] text-[#777] mt-0.5">
                Tap 'Scan a Product' above to test your first packaged food item.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentScans.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  onClick={() => onProductClick(item)}
                  className="bg-[#1A1A1A] hover:bg-[#202020] rounded-[20px] border border-[#292929] p-3 flex items-center gap-3 cursor-pointer transition-all active:scale-98 group"
                >
                  {/* Product Image */}
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.productName}
                    className="w-14 h-14 object-cover rounded-xl bg-black border border-[#333] shrink-0"
                    onError={(e) => {
                      (e.target as any).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&q=80';
                    }}
                  />

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] uppercase font-bold text-[#F26A0A] tracking-wider block truncate">
                      {item.product.brand}
                    </span>
                    <h4 className="text-xs font-semibold text-[#F5F5F5] truncate mt-0.5">
                      {item.product.productName}
                    </h4>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <Badge status={item.scoreResult.suitabilityStatus} size="sm" />
                    </div>
                  </div>

                  {/* Score Pill */}
                  <div className="flex flex-col items-end shrink-0 pl-1">
                    <div className="px-2.5 py-1 rounded-xl bg-[#121212] border border-[#303030] flex items-baseline gap-0.5">
                      <span className="text-sm font-bold text-[#F5F5F5] font-poppins">
                        {item.scoreResult.overallScore.toFixed(1)}
                      </span>
                      <span className="text-[10px] text-[#888]">/10</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Saved Products Shortcut */}
        {savedCount > 0 && (
          <div
            onClick={onViewSaved}
            className="bg-[#171717] rounded-2xl border border-[#262626] p-3.5 flex items-center justify-between cursor-pointer hover:border-[#333] transition-all"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#222] text-[#F26A0A] flex items-center justify-center">
                <Bookmark className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-semibold text-[#F5F5F5]">
                  Saved Favorite Foods
                </span>
                <span className="text-[11px] text-[#888] block">
                  {savedCount} items bookmarked
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#888]" />
          </div>
        )}
      </div>
    </div>
  );
};
