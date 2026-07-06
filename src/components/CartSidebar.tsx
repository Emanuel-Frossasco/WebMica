'use client';

import Image from 'next/image';
import { useCart } from './CartProvider';

function formatPrice(precio: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(precio);
}

export default function CartSidebar() {
  const { items, isOpen, closeCart, removeFromCart, updateQuantity, totalPrice, clearCart } = useCart();

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[60] animate-overlay cursor-pointer"
          onClick={closeCart}
          id="cart-overlay"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 right-0 h-full w-full sm:w-[420px] z-[70] bg-mika-cream-light flex flex-col
                    ${isOpen ? 'animate-slide-in-right' : 'translate-x-full'}
                    ${!isOpen ? 'pointer-events-none' : ''}`}
        id="cart-sidebar"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-mika-taupe/20">
          <h2 className="font-heading text-xl text-mika-brown-dark tracking-[0.1em]">
            Tu Carrito
          </h2>
          <button
            onClick={closeCart}
            className="p-2 text-mika-brown-medium hover:text-mika-brown-dark transition-colors"
            aria-label="Cerrar carrito"
            id="cart-close"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-mika-taupe/40 mb-4">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 01-8 0" />
              </svg>
              <p className="text-mika-brown-medium text-sm font-light tracking-wider">
                Tu carrito está vacío
              </p>
              <p className="text-mika-taupe text-xs font-light mt-2">
                Explorá nuestra colección
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.producto.id}
                  className="flex gap-4 bg-white/60 rounded-lg p-3 animate-fade-in"
                  id={`cart-item-${item.producto.id}`}
                >
                  {/* Thumbnail */}
                  <div className="w-20 h-24 rounded-md bg-mika-cream overflow-hidden flex-shrink-0 relative">
                    {item.producto.imagen_url ? (
                      <Image
                        src={item.producto.imagen_url}
                        alt={item.producto.nombre}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-mika-cream">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-mika-taupe/40">
                          <rect x="3" y="3" width="18" height="18" rx="2" />
                          <circle cx="8.5" cy="8.5" r="1.5" />
                          <polyline points="21,15 16,10 5,21" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <h4 className="font-heading text-sm text-mika-brown-dark tracking-wide truncate">
                        {item.producto.nombre}
                      </h4>
                      <p className="text-xs text-mika-brown-medium font-light mt-0.5">
                        {formatPrice(item.producto.precio)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 border border-mika-taupe/20 rounded">
                        <button
                          onClick={() => updateQuantity(item.producto.id, item.cantidad - 1)}
                          className="w-7 h-7 flex items-center justify-center text-mika-brown-medium hover:text-mika-brown-dark transition-colors text-sm"
                          aria-label="Reducir cantidad"
                        >
                          −
                        </button>
                        <span className="text-xs text-mika-brown-dark font-medium min-w-[16px] text-center">
                          {item.cantidad}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.producto.id, item.cantidad + 1)}
                          className="w-7 h-7 flex items-center justify-center text-mika-brown-medium hover:text-mika-brown-dark transition-colors text-sm"
                          aria-label="Aumentar cantidad"
                        >
                          +
                        </button>
                      </div>

                      {/* Remove */}
                      <button
                        onClick={() => removeFromCart(item.producto.id)}
                        className="text-mika-brown-medium/50 hover:text-mika-error transition-colors p-1"
                        aria-label="Eliminar producto"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <polyline points="3,6 5,6 21,6" />
                          <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-mika-taupe/20 px-6 py-5 space-y-4">
            {/* Total */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.2em] text-mika-brown-medium font-light">
                Total
              </span>
              <span className="font-heading text-xl text-mika-brown-dark tracking-wider">
                {formatPrice(totalPrice)}
              </span>
            </div>

            {/* Checkout Button */}
            <button
              onClick={() => {
                closeCart();
                window.location.href = '/checkout';
              }}
              className="w-full py-4 bg-mika-brown-dark text-mika-cream text-[11px] uppercase tracking-[0.25em] font-light
                         hover:bg-mika-brown transition-colors duration-300 rounded-md"
              id="checkout-button"
            >
              Proceder al pago
            </button>

            {/* Clear Cart */}
            <button
              onClick={clearCart}
              className="w-full py-2 text-[10px] uppercase tracking-[0.2em] text-mika-brown-medium/60 hover:text-mika-error transition-colors font-light"
              id="clear-cart"
            >
              Vaciar carrito
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
