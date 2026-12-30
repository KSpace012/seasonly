import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingBag, ArrowRight } from 'lucide-react';
import type { ClothingSize, Product, ProductColor } from '../../types';
import { formatINR, getEffectivePrice } from '../../lib/format';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

interface QuickSizeModalProps {
  product: Product;
  onClose: () => void;
}

export function QuickSizeModal({ product, onClose }: QuickSizeModalProps) {
  const { addItem, openDrawer } = useCart();
  const { showToast } = useToast();

  const [selectedSize, setSelectedSize] = useState<ClothingSize | null>(null);
  const [selectedColor, setSelectedColor] = useState<ProductColor>(product.colors[0]);
  const [error, setError] = useState('');

  const handleAdd = () => {
    if (!selectedSize) {
      setError('Please select a size to add this item to your bag.');
      return;
    }
    addItem(product, selectedSize, selectedColor, 1);
    showToast(`Added ${product.name} (${selectedSize}, ${selectedColor.name}) to bag.`);
    onClose();
    openDrawer();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="animate-fade-in absolute inset-0 bg-[#171717]/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Quick add ${product.name}`}
        className="animate-scale-in relative z-10 w-full max-w-lg overflow-hidden rounded-sm bg-[#FAF9F6] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#E5E2DC] px-5 py-3.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E6C67]">
            Quick Add · {product.seasonSlug}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-sm text-[#171717] hover:bg-[#EEEEEC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-12">
          <div className="aspect-[3/4] overflow-hidden rounded-sm bg-[#EEEEEC] sm:col-span-5">
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col sm:col-span-7">
            <h3 className="text-lg font-semibold text-[#171717]">{product.name}</h3>
            <p className="mt-1 text-base font-semibold text-[#171717]">
              {formatINR(getEffectivePrice(product))}
            </p>
            <p className="mt-1.5 text-xs text-[#6E6C67]">{product.fabricTag}</p>

            {/* Colors */}
            <div className="mt-4">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#303030]">
                Color: <span className="font-normal text-[#6E6C67]">{selectedColor.name}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => {
                  const active = color.name === selectedColor.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs transition-colors ${
                        active
                          ? 'border-[#171717] bg-white text-[#171717]'
                          : 'border-[#DDDAD3] bg-transparent text-[#6E6C67] hover:border-[#8E8C86]'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-black/15"
                        style={{ backgroundColor: color.hex }}
                      />
                      {color.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sizes */}
            <div className="mt-4">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#303030]">
                Select Size
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setError('');
                      }}
                      className={`min-w-[44px] rounded-sm border px-3 py-2 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#171717] bg-[#171717] text-[#FAF9F6]'
                          : 'border-[#DDDAD3] bg-white text-[#171717] hover:border-[#171717]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
              {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
            </div>

            <div className="mt-auto space-y-2 pt-5">
              <button
                type="button"
                onClick={handleAdd}
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#171717] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-colors hover:bg-[#2c2c2c]"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Bag
              </button>
              <Link
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-[#6E6C67] hover:text-[#171717]"
              >
                View full product details
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
