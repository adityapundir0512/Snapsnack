import React from 'react';
import { SearchX, ScanLine, Edit3, X } from 'lucide-react';

interface ProductNotFoundModalProps {
  barcode: string;
  isOpen: boolean;
  onTryAgain: () => void;
  onManualEntry: () => void;
  onClose: () => void;
}

export const ProductNotFoundModal: React.FC<ProductNotFoundModalProps> = ({
  barcode,
  isOpen,
  onTryAgain,
  onManualEntry,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-5 font-poppins">
      <div className="w-full max-w-sm bg-[#1A1A1A] rounded-[28px] border border-[#303030] p-6 text-center relative shadow-2xl animate-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#242424] flex items-center justify-center text-[#929292] hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-16 h-16 rounded-full bg-[#F26A0A]/15 border border-[#F26A0A]/30 flex items-center justify-center text-[#F26A0A] mx-auto mb-4">
          <SearchX className="w-8 h-8" />
        </div>

        <h3 className="text-lg font-bold text-[#F5F5F5]">
          We Couldn't Find This Product
        </h3>

        <p className="text-xs text-[#929292] mt-2 leading-relaxed">
          Barcode <span className="font-mono text-[#F26A0A]">{barcode}</span> is not yet cataloged in the Open Food Facts global database.
        </p>

        <div className="space-y-2.5 mt-6">
          <button
            onClick={onTryAgain}
            className="w-full py-3.5 px-4 rounded-btn bg-[#F26A0A] text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-orange-glow active:scale-98 transition-all"
          >
            <ScanLine className="w-4 h-4" />
            Try Scanning Again
          </button>

          <button
            onClick={onManualEntry}
            className="w-full py-3 px-4 rounded-btn bg-[#242424] border border-[#333] text-[#F5F5F5] font-medium text-xs flex items-center justify-center gap-2 hover:bg-[#2C2C2C] active:scale-98 transition-all"
          >
            <Edit3 className="w-4 h-4 text-[#F26A0A]" />
            Enter Product Details Manually
          </button>
        </div>
      </div>
    </div>
  );
};
