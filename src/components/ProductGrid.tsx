'use client';

import type { Producto } from '@/lib/types';
import ProductCard from './ProductCard';

interface ProductGridProps {
  productos: Producto[];
}

export default function ProductGrid({ productos }: ProductGridProps) {
  if (productos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-mika-cream/15 mb-6">
          <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
          <polyline points="3.27,6.96 12,12.01 20.73,6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
        <p className="text-mika-cream/30 text-sm font-light tracking-wider">
          No hay productos disponibles todavía
        </p>
        <p className="text-mika-cream/20 text-xs font-light mt-2">
          Pronto agregaremos nuevas creaciones
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 lg:gap-10">
      {productos.map((producto, index) => (
        <ProductCard key={producto.id} producto={producto} index={index} />
      ))}
    </div>
  );
}
