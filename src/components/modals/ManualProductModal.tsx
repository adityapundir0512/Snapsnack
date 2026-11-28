import React, { useState } from 'react';
import { X, Plus, AlertCircle } from 'lucide-react';
import { ProductData } from '../../types/product';

interface ManualProductModalProps {
  initialBarcode?: string;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (product: ProductData) => void;
}

export const ManualProductModal: React.FC<ManualProductModalProps> = ({
  initialBarcode = '',
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [productName, setProductName] = useState('');
  const [brand, setBrand] = useState('');
  const [barcode, setBarcode] = useState(initialBarcode);
  const [servingSize, setServingSize] = useState('100g');
  const [ingredientsText, setIngredientsText] = useState('');

  // Nutrients
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [totalSugar, setTotalSugar] = useState('');
  const [addedSugar, setAddedSugar] = useState('');
  const [totalFat, setTotalFat] = useState('');
  const [saturatedFat, setSaturatedFat] = useState('');
  const [sodium, setSodium] = useState('');
  const [fiber, setFiber] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim() || !brand.trim()) {
      alert('Please provide at least product name and brand.');
      return;
    }

    const ingredientsList = ingredientsText
      .split(/[,;\n]/)
      .map(s => s.trim().toLowerCase())
      .filter(Boolean);

    const generatedBarcode = barcode.trim() || `MANUAL_${Date.now()}`;

    const newProduct: ProductData = {
      id: `manual_${Date.now()}`,
      barcode: generatedBarcode,
      productName: productName.trim(),
      brand: brand.trim(),
      imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80',
      category: 'User Manual Entry',
      servingSize: servingSize.trim() || '100g',
      ingredientsText: ingredientsText.trim(),
      ingredientsList,
      nutrientsPer100g: {
        calories: Number(calories) || 0,
        protein: Number(protein) || 0,
        carbohydrates: Number(carbs) || 0,
        totalSugar: Number(totalSugar) || 0,
        addedSugar: addedSugar ? Number(addedSugar) : undefined,
        totalFat: Number(totalFat) || 0,
        saturatedFat: Number(saturatedFat) || 0,
        sodium: Number(sodium) || 0,
        fiber: fiber ? Number(fiber) : undefined,
      },
      allergens: [],
      labels: ['Manual Entry'],
      dataSource: 'manual',
      completeness: (calories && protein && carbs && totalSugar && totalFat) ? 90 : 50,
    };

    onSubmit(newProduct);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4">
      <div className="w-full max-w-lg bg-[#171717] rounded-t-[32px] md:rounded-[28px] border border-[#2E2E2E] max-h-[90vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-[#282828]">
          <div>
            <h3 className="text-base font-bold text-[#F5F5F5]">Enter Product Manually</h3>
            <p className="text-xs text-[#929292]">Provide package label information</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#242424] flex items-center justify-center text-[#929292] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          {/* Basic Details */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-semibold text-[#F26A0A] uppercase tracking-wider">
              Product Information
            </h4>
            
            <div>
              <label className="block text-[#C5C5C5] mb-1 font-medium">Product Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Whole Wheat Sourdough Bread"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl px-3.5 py-2.5 text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#C5C5C5] mb-1 font-medium">Brand *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Artisanal Bakery"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl px-3.5 py-2.5 text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#C5C5C5] mb-1 font-medium">Barcode (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. 890123456789"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl px-3.5 py-2.5 text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none font-mono"
                />
              </div>
            </div>
          </div>

          {/* Nutritional Values per 100g */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-semibold text-[#F26A0A] uppercase tracking-wider">
                Nutritional Values (Per 100g)
              </h4>
              <span className="text-[10px] text-[#888]">From nutrition facts table</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#C5C5C5] mb-1">Calories (kcal)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 250"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl px-3.5 py-2.5 text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#C5C5C5] mb-1">Protein (g)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 8.5"
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl px-3.5 py-2.5 text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#C5C5C5] mb-1">Total Carbs (g)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 45"
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value)}
                  className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl px-3.5 py-2.5 text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#C5C5C5] mb-1">Total Sugar (g)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 4.2"
                  value={totalSugar}
                  onChange={(e) => setTotalSugar(e.target.value)}
                  className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl px-3.5 py-2.5 text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#C5C5C5] mb-1">Added Sugar (g)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 0.0"
                  value={addedSugar}
                  onChange={(e) => setAddedSugar(e.target.value)}
                  className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl px-3.5 py-2.5 text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#C5C5C5] mb-1">Total Fat (g)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 3.0"
                  value={totalFat}
                  onChange={(e) => setTotalFat(e.target.value)}
                  className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl px-3.5 py-2.5 text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#C5C5C5] mb-1">Saturated Fat (g)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 0.5"
                  value={saturatedFat}
                  onChange={(e) => setSaturatedFat(e.target.value)}
                  className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl px-3.5 py-2.5 text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#C5C5C5] mb-1">Sodium (mg)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 320"
                  value={sodium}
                  onChange={(e) => setSodium(e.target.value)}
                  className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl px-3.5 py-2.5 text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[#C5C5C5] mb-1">Dietary Fiber (g)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 6.0"
                  value={fiber}
                  onChange={(e) => setFiber(e.target.value)}
                  className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl px-3.5 py-2.5 text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Ingredients list */}
          <div className="space-y-1.5 pt-2">
            <label className="block text-[#C5C5C5] font-medium">Ingredients (comma-separated)</label>
            <textarea
              rows={3}
              placeholder="e.g. Whole wheat flour, water, sourdough culture, sea salt, yeast."
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl p-3 text-white placeholder-[#666] focus:border-[#F26A0A] focus:outline-none text-xs leading-relaxed"
            />
          </div>

          {/* Bottom Button */}
          <div className="pt-3">
            <button
              type="submit"
              className="w-full py-3.5 rounded-btn bg-[#F26A0A] text-white font-semibold text-sm shadow-orange-glow active:scale-98 transition-all"
            >
              Analyze Product Health Score
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
