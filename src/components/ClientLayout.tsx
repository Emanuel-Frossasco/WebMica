'use client';

import { CartProvider } from './CartProvider';
import Navbar from './Navbar';
import Footer from './Footer';
import CartSidebar from './CartSidebar';
import type { ReactNode } from 'react';

export default function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
      <CartSidebar />
    </CartProvider>
  );
}
