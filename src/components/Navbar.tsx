'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from './CartProvider';

export default function Navbar() {
  const { toggleCart, totalItems } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '/shop', label: 'Shop' },
    { href: '/nosotros', label: 'Nosotros' },
    { href: '/contacto', label: 'Contacto' },
  ];

  return (
    <header className="sticky top-0 z-50 glass-dark border-b border-white/[0.04] w-full">
      <div className="w-full px-8 lg:px-16 xl:px-32 2xl:px-40">
        {/* Desktop Layout */}
        <div className="hidden lg:flex flex-col w-full py-5 gap-7">
          {/* Top Row: Search, Logo, Icons */}
          <div className="grid grid-cols-3 items-center w-full">
            <div className="flex justify-start xl:pl-24 2xl:pl-[15vw]">
              <div className="flex items-center border-b border-mika-cream/20 pb-1.5 w-64 text-mika-cream/50 bg-transparent transition-colors focus-within:border-mika-cream/60 focus-within:text-mika-cream/80 group">
                <input
                  type="text"
                  placeholder="¿Qué estás buscando?"
                  className="bg-transparent border-none outline-none text-[11px] font-light w-full placeholder:text-mika-cream/40 transition-colors"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const query = e.currentTarget.value.trim();
                      if (query) {
                        window.location.href = `/shop?q=${encodeURIComponent(query)}`;
                      } else {
                        window.location.href = `/shop`;
                      }
                    }
                  }}
                />
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="ml-2 flex-shrink-0 group-focus-within:text-mika-cream/80 transition-colors">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </div>
            </div>

            {/* Center: Logo */}
            <div className="flex justify-center">
              <Link
                href="/"
                className="flex flex-col items-center group"
                id="navbar-logo-desktop"
              >
                <Image
                  src="/logo.png"
                  alt="MIKA - Artes en Velas y Yeso"
                  width={140}
                  height={140}
                  className="h-14 lg:h-16 w-auto object-contain transition-transform duration-700 group-hover:scale-105"
                  priority
                />
              </Link>
            </div>

            {/* Right: User & Cart Icons */}
            <div className="flex justify-end items-center gap-8">
              {/* User Icon */}
              <Link href="/admin" className="text-mika-cream/50 hover:text-mika-cream transition-colors duration-300" aria-label="Panel de Administración">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </Link>

              {/* Cart Icon */}
              <button
                onClick={toggleCart}
                className="relative text-mika-cream/50 hover:text-mika-cream transition-colors duration-300"
                aria-label="Carrito de compras"
                id="cart-toggle-desktop"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 01-8 0" />
                </svg>
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] flex items-center justify-center bg-mika-accent text-mika-brown-dark text-[9px] font-semibold rounded-full animate-scale-in">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Bottom Row: Centered Navigation Links */}
          <nav className="flex items-center gap-12 justify-center w-full" id="desktop-nav">
            <Link href="/" className="text-xs uppercase tracking-[0.2em] text-mika-cream/60 hover:text-mika-cream transition-colors duration-300 font-light">
              INICIO
            </Link>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs uppercase tracking-[0.2em] text-mika-cream/60 hover:text-mika-cream transition-colors duration-300 font-light"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Mobile Layout */}
        <div className="flex lg:hidden items-center justify-between py-4">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 -ml-2 text-mika-cream/60 hover:text-mika-cream transition-colors"
            aria-label="Menú"
            id="mobile-menu-toggle"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              {isMobileMenuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3" y1="7" x2="21" y2="7" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="17" x2="21" y2="17" />
                </>
              )}
            </svg>
          </button>

          <Link href="/" className="flex flex-col items-center" id="navbar-logo-mobile">
            <Image
              src="/logo.png"
              alt="MIKA - Artes en Velas y Yeso"
              width={160}
              height={160}
              className="h-20 w-auto object-contain"
              priority
            />
          </Link>

          <button
            onClick={toggleCart}
            className="relative p-2 -mr-2 text-mika-cream/60 hover:text-mika-cream transition-colors"
            aria-label="Carrito de compras"
            id="cart-toggle-mobile"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 01-8 0" />
            </svg>
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-mika-accent text-mika-brown-dark text-[9px] font-semibold rounded-full animate-scale-in">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <nav className="lg:hidden border-t border-white/[0.06] animate-fade-in" id="mobile-nav">
          <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col items-center gap-6">
            {/* Mobile Search Bar */}
            <div className="w-full max-w-sm flex items-center border-b border-mika-cream/20 pb-2 mb-4 group focus-within:border-mika-cream/60 text-mika-cream/50 focus-within:text-mika-cream/80 transition-colors">
              <input
                type="text"
                placeholder="¿Qué estás buscando?"
                className="bg-transparent border-none outline-none text-[12px] font-light w-full placeholder:text-mika-cream/40 transition-colors"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    setIsMobileMenuOpen(false);
                    const query = e.currentTarget.value.trim();
                    if (query) {
                      window.location.href = `/shop?q=${encodeURIComponent(query)}`;
                    } else {
                      window.location.href = `/shop`;
                    }
                  }
                }}
              />
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="ml-2 flex-shrink-0 transition-colors">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>

            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-[12px] uppercase tracking-[0.25em] text-mika-cream/50 hover:text-mika-cream transition-colors duration-300 font-light"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
