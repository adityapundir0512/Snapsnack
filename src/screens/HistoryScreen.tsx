import React, { useState } from 'react';
import { ScanHistoryItem } from '../types/scoring';
import { Badge } from '../components/common/Badge';
import { 
  History, Bookmark, Trash2, Filter, Search, ArrowRight, ScanLine 
} from 'lucide-react';

interface HistoryScreenProps {
  history: ScanHistoryItem[];
  onProductClick: (item: ScanHistoryItem) => void;
  onToggleSave: (barcode: string) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onScanClick: () => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  history,
  onProductClick,
  onToggleSave,
  onDeleteItem,
  onClearAll,
  onScanClick,
}) => {
  const [filter, setFilter] = useState<'All' | 'Good Fit' | 'Moderate Fit' | 'Not a Great Fit'>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const filterOptions: ('All' | 'Good Fit' | 'Moderate Fit' | 'Not a Great Fit')[] = [
    'All',
    'Good Fit',
    'Moderate Fit',
    'Not a Great Fit',
  ];

  const filteredHistory = history.filter((item) => {
    // Suitability match
    if (filter !== 'All') {
      if (filter === 'Not a Great Fit') {
        if (
          item.scoreResult.suitabilityStatus !== 'Not a Great Fit' &&
          item.scoreResult.suitabilityStatus !== 'Potential Dietary Conflict'
        ) {
          return false;
        }
      } else if (item.scoreResult.suitabilityStatus !== filter) {
        return false;
      }
    }

    // Search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchName = item.product.productName.toLowerCase().includes(q);
      const matchBrand = item.product.brand.toLowerCase().includes(q);
      const matchBarcode = item.barcode.includes(q);
      return matchName || matchBrand || matchBarcode;
    }

    return true;
  });

  return (
    <div className="flex-1 flex flex-col font-poppins bg-[#101010] text-[#F5F5F5] pb-6">
      {/* Header */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#F26A0A]/15 text-[#F26A0A] flex items-center justify-center">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#F5F5F5]">
                Scan History
              </h1>
              <p className="text-xs text-[#929292]">
                {history.length} food items evaluated
              </p>
            </div>
          </div>

          {history.length > 0 && (
            <button
              onClick={() => {
                if (confirm('Clear all scan history?')) {
                  onClearAll();
                }
              }}
              className="text-[11px] text-[#888] hover:text-[#EF4444] transition-colors"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Search Bar */}
        <div className="relative mt-3.5">
          <Search className="w-3.5 h-3.5 text-[#777] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by product, brand, or barcode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#181818] border border-[#2E2E2E] rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
          />
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-3 no-scrollbar">
          {filterOptions.map((opt) => (
            <button
              key={opt}
              onClick={() => setFilter(opt)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                filter === opt
                  ? 'bg-[#F26A0A] text-white shadow-orange-glow-sm'
                  : 'bg-[#1C1C1C] border border-[#2E2E2E] text-[#929292] hover:text-white'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* History List */}
      <div className="px-5 space-y-2.5 flex-1 overflow-y-auto">
        {filteredHistory.length === 0 ? (
          <div className="bg-[#171717] rounded-[24px] border border-[#282828] p-8 text-center my-6">
            <div className="w-12 h-12 rounded-full bg-[#222] text-[#888] flex items-center justify-center mx-auto mb-3">
              <History className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-[#E5E5E5]">No Scans Match Filter</h3>
            <p className="text-xs text-[#888] mt-1 max-w-xs mx-auto">
              {history.length === 0
                ? 'Your scan history is empty. Scan barcodes to build your health log.'
                : 'No items match your active search or filter selection.'}
            </p>
            {history.length === 0 && (
              <button
                onClick={onScanClick}
                className="mt-4 px-4 py-2.5 rounded-btn bg-[#F26A0A] text-white font-semibold text-xs inline-flex items-center gap-1.5 shadow-orange-glow"
              >
                <ScanLine className="w-4 h-4" />
                Scan First Item
              </button>
            )}
          </div>
        ) : (
          filteredHistory.map((item) => {
            const formattedDate = new Date(item.scannedAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={item.id}
                className="bg-[#1A1A1A] hover:bg-[#202020] rounded-[22px] border border-[#2A2A2A] p-3.5 flex items-center gap-3 transition-all group"
              >
                {/* Product Image */}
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

                {/* Details */}
                <div
                  onClick={() => onProductClick(item)}
                  className="flex-1 min-w-0 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-[#F26A0A] tracking-wider truncate">
                      {item.product.brand}
                    </span>
                    <span className="text-[10px] text-[#777]">
                      {formattedDate}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-[#F5F5F5] truncate mt-0.5">
                    {item.product.productName}
                  </h3>

                  <div className="flex items-center gap-2 mt-1.5">
                    <Badge status={item.scoreResult.suitabilityStatus} size="sm" />
                  </div>
                </div>

                {/* Score & Actions */}
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="px-2.5 py-1 rounded-xl bg-[#121212] border border-[#303030] text-right">
                    <span className="text-sm font-bold text-[#F5F5F5] font-poppins">
                      {item.scoreResult.overallScore.toFixed(1)}
                    </span>
                    <span className="text-[10px] text-[#888]">/10</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSave(item.barcode);
                      }}
                      title="Save / Bookmark"
                      className={`p-1.5 rounded-lg border transition-all ${
                        item.isSaved
                          ? 'bg-[#F26A0A] border-[#F26A0A] text-white'
                          : 'bg-[#222] border-[#333] text-[#888] hover:text-white'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteItem(item.id);
                      }}
                      title="Remove from history"
                      className="p-1.5 rounded-lg bg-[#222] border border-[#333] text-[#888] hover:text-[#EF4444] transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
