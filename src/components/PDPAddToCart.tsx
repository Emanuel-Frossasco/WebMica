'use client';

import { useCart } from './CartProvider';
import type { Producto } from '@/lib/types';

export default function PDPAddToCart({ producto }: { producto: Producto }) {
  const { addToCart } = useCart();

  if (producto.stock === 0) {
    return (
      <button disabled className="w-full py-4 bg-transparent border border-mika-cream/20 text-mika-cream/50 uppercase tracking-[0.2em] text-xs font-light rounded cursor-not-allowed">
        Agotado
      </button>
    );
  }

  return (
    <button 
      onClick={() => addToCart(producto)}
      className="w-full py-4 bg-mika-cream text-mika-brown-dark hover:bg-mika-cream-light uppercase tracking-[0.2em] text-xs font-bold rounded transition-colors"
    >
      Añadir al carrito
    </button>
  );
}
