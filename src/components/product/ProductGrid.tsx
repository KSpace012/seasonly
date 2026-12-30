import { useState } from 'react';
import type { Product } from '../../types';
import { ProductCard } from './ProductCard';
import { QuickSizeModal } from './QuickSizeModal';

interface ProductGridProps {
  products: Product[];
  columns?: 3 | 4;
  loading?: boolean;
}

export function ProductGrid({ products, columns = 4, loading = false }: ProductGridProps) {
  const [quickAddProduct, setQuickAddProduct] = useState<Product | null>(null);

  const gridClass =
    columns === 3
      ? 'grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3'
      : 'grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4';

  if (loading) {
    return (
      <div className={gridClass}>
        {Array.from({ length: columns === 3 ? 6 : 8 }).map((_, idx) => (
          <div key={idx} className="space-y-3">
            <div className="skeleton-shimmer aspect-[3/4] rounded-sm" />
            <div className="skeleton-shimmer h-3 w-1/3 rounded-sm" />
            <div className="skeleton-shimmer h-4 w-4/5 rounded-sm" />
            <div className="skeleton-shimmer h-3 w-1/2 rounded-sm" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className={gridClass}>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onQuickAdd={(p) => setQuickAddProduct(p)}
          />
        ))}
      </div>

      {quickAddProduct && (
        <QuickSizeModal
          product={quickAddProduct}
          onClose={() => setQuickAddProduct(null)}
        />
      )}
    </>
  );
}
