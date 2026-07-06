'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Producto } from '@/lib/types';
import { useCart } from './CartProvider';

interface ProductCardProps {
  producto: Producto;
  index?: number;
}

function formatPrice(precio: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(precio);
}

export default function ProductCard({ producto, index = 0 }: ProductCardProps) {
  const { addToCart } = useCart();

  const delayClass = `stagger-${Math.min(index + 1, 8)}`;

  return (
    <article
      className={`group opacity-0 animate-fade-in ${delayClass}`}
      id={`product-card-${producto.id}`}
    >
      {/* Image */}
      <Link href={`/producto/${producto.id}`} className="block">
        <div className="product-image-wrapper aspect-[3/4] rounded-lg bg-mika-brown/50 mb-4 relative overflow-hidden">
          {producto.imagen_url ? (
            <Image
              src={producto.imagen_url}
              alt={producto.nombre}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover rounded-lg group-hover:scale-105 transition-transform duration-700"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center rounded-lg bg-mika-brown/30">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-mika-cream/20">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 1.74.5 3.37 1.41 4.84.95 1.54 2.2 2.86 3.16 4.4.47.75.81 1.45 1.17 2.26.1.24.35.5.76.5s.66-.26.76-.5c.36-.81.7-1.51 1.17-2.26.96-1.54 2.21-2.86 3.16-4.4C17.5 12.37 18 10.74 18 9c0-3.87-3.13-7-7-7z" />
              </svg>
            </div>
          )}

          {/* Stock Badge */}
          {producto.stock <= 3 && producto.stock > 0 && (
            <span className="absolute top-3 left-3 px-3 py-1 bg-mika-accent/90 text-mika-brown-dark text-[10px] uppercase tracking-[0.15em] rounded-full font-medium z-10">
              Últimas unidades
            </span>
          )}
          {producto.stock === 0 && (
            <div className="absolute inset-0 bg-mika-brown-dark/60 rounded-lg flex items-center justify-center z-10">
              <span className="px-4 py-2 border border-mika-cream/30 text-mika-cream/70 text-[11px] uppercase tracking-[0.2em] font-light">
                Agotado
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="space-y-2">
        <Link href={`/producto/${producto.id}`}>
          <h3 className="font-heading text-lg lg:text-xl text-mika-cream/90 tracking-wide group-hover:text-mika-cream transition-colors duration-300">
            {producto.nombre}
          </h3>
        </Link>
        {producto.descripcion && (
          <p className="text-[13px] text-mika-cream/40 font-light line-clamp-2 leading-relaxed">
            {producto.descripcion}
          </p>
        )}
        <p className="text-sm text-mika-taupe tracking-wider font-light">
          {formatPrice(producto.precio)}
        </p>
      </div>

      {/* Add to Cart Button */}
      <button
        onClick={() => addToCart(producto)}
        disabled={producto.stock === 0}
        className="mt-4 w-full py-3 border border-mika-cream/20 text-[11px] uppercase tracking-[0.2em] text-mika-cream/70 
                   hover:bg-mika-cream hover:text-mika-brown-dark hover:border-mika-cream
                   disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-mika-cream/70 disabled:hover:border-mika-cream/20
                   transition-all duration-400 rounded-md font-light"
        id={`add-to-cart-${producto.id}`}
      >
        {producto.stock === 0 ? 'Sin Stock' : 'Añadir al carrito'}
      </button>
    </article>
  );
}
