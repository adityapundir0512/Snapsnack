import React, { useState } from 'react';
import { ScanHistoryItem } from '../types/scoring';
import { Badge } from '../components/common/Badge';
import { Bookmark, Trash2, Search, ArrowRight, ScanLine } from 'lucide-react';

interface SavedScreenProps {
  savedItems: ScanHistoryItem[];
  onProductClick: (item: ScanHistoryItem) => void;
  onRemoveSaved: (barcode: string) => void;
  onScanClick: () => void;
}

export const SavedScreen: React.FC<SavedScreenProps> = ({
  savedItems,
  onProductClick,
  onRemoveSaved,
  onScanClick,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = savedItems.filter((item) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      item.product.productName.toLowerCase().includes(q) ||
      item.product.brand.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex-1 flex flex-col font-poppins bg-[#101010] text-[#F5F5F5] pb-6">
      {/* Header */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#F26A0A]/15 text-[#F26A0A] flex items-center justify-center">
            <Bookmark className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#F5F5F5]">
              Saved Products
            </h1>
            <p className="text-xs text-[#929292]">
              {savedItems.length} bookmarked food items
            </p>
          </div>
        </div>

        {/* Search Bar */}
        {savedItems.length > 0 && (
          <div className="relative mt-3.5">
            <Search className="w-3.5 h-3.5 text-[#777] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search saved foods..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#181818] border border-[#2E2E2E] rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* List */}
      <div className="px-5 space-y-2.5 flex-1 overflow-y-auto">
        {filteredItems.length === 0 ? (
          <div className="bg-[#171717] rounded-[24px] border border-[#282828] p-8 text-center my-6">
            <div className="w-12 h-12 rounded-full bg-[#222] text-[#888] flex items-center justify-center mx-auto mb-3">
              <Bookmark className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-[#E5E5E5]">No Saved Foods</h3>
            <p className="text-xs text-[#888] mt-1 max-w-xs mx-auto">
              Tap the bookmark icon on any product analysis screen to save your go-to groceries and pantry items.
            </p>
            <button
              onClick={onScanClick}
              className="mt-4 px-4 py-2.5 rounded-btn bg-[#F26A0A] text-white font-semibold text-xs inline-flex items-center gap-1.5 shadow-orange-glow active:scale-95 transition-all"
            >
              <ScanLine className="w-4 h-4" />
              Scan a Product Now
            </button>
          </div>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-[#1A1A1A] hover:bg-[#202020] rounded-[22px] border border-[#2A2A2A] p-3.5 flex items-center gap-3 transition-all group"
            >
              <div
                onClick={() => onProductClick(item)}
                className="cursor-pointer shrink-0"
              >
                <img
                  src={item.product.imageUrl}
                  alt={item.product.productName}
                  className="w-16 h-16 object-cover rounded-xl bg-black border border-[#333]"
                  onError={(e) => {
                    (e.target as any).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&q=80';
                  }}
                />
              </div>

              <div
                onClick={() => onProductClick(item)}
                className="flex-1 min-w-0 cursor-pointer"
              >
                <span className="text-[10px] uppercase font-bold text-[#F26A0A] tracking-wider truncate block">
                  {item.product.brand}
                </span>
                <h3 className="text-xs font-bold text-[#F5F5F5] truncate mt-0.5">
                  {item.product.productName}
                </h3>
                <div className="mt-1.5 flex items-center gap-2">
                  <Badge status={item.scoreResult.suitabilityStatus} size="sm" />
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <div className="px-2.5 py-1 rounded-xl bg-[#121212] border border-[#303030] text-right">
                  <span className="text-sm font-bold text-[#F5F5F5] font-poppins">
                    {item.scoreResult.overallScore.toFixed(1)}
                  </span>
                  <span className="text-[10px] text-[#888]">/10</span>
                </div>

                <button
                  onClick={() => onRemoveSaved(item.barcode)}
                  title="Remove from saved"
                  className="p-1.5 rounded-lg bg-[#222] border border-[#333] text-[#888] hover:text-[#EF4444] transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
