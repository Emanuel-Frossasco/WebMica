'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Image from 'next/image';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';

// Tipos básicos para la vista
interface OrdenItem {
  id: string;
  cantidad: number;
  precio_unitario: number;
  productos: {
    nombre: string;
    imagen_url: string | null;
  } | null;
}

interface Orden {
  id: string;
  created_at: string;
  total: number;
  estado: string;
  metodo_pago: string;
  orden_items: OrdenItem[];
}

function formatPrice(precio: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(precio);
}

const supabase = createClient();

export default function PerfilPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPerfil = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }
      setUser(session.user);

      // Cargar órdenes del usuario
      const { data: ordenesData, error } = await supabase
        .from('ordenes')
        .select(`
          id, created_at, total, estado, metodo_pago,
          orden_items (
            id, cantidad, precio_unitario,
            productos ( nombre, imagen_url )
          )
        `)
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (!error && ordenesData) {
        setOrdenes(ordenesData as unknown as Orden[]);
      }
      setLoading(false);
    };

    fetchPerfil();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-6 bg-mika-brown-dark flex justify-center">
        <div className="w-8 h-8 border-4 border-mika-cream/20 border-t-mika-cream rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 px-6 lg:px-8 bg-mika-brown-dark" id="perfil-page">
      <div className="max-w-4xl mx-auto">
        
        {/* Header del Perfil */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-mika-brown/30 p-8 rounded-xl border border-white/5 animate-fade-in mb-10">
          <div className="flex items-center gap-6 text-center md:text-left">
            <div className="w-20 h-20 bg-mika-cream/10 rounded-full flex items-center justify-center text-mika-cream text-2xl font-heading">
              {user?.email?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="font-heading text-2xl text-mika-cream tracking-wide mb-1">
                Mi Perfil
              </h1>
              <p className="text-sm text-mika-cream/50 font-light">
                {user?.email}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="px-6 py-2 border border-mika-error/30 text-mika-error/80 text-[10px] uppercase tracking-[0.2em] rounded hover:bg-mika-error hover:text-white transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>

        {/* Historial de Órdenes */}
        <div className="animate-fade-in-up stagger-1">
          <h2 className="font-heading text-xl text-mika-cream tracking-wide mb-6">
            Mis Pedidos
          </h2>

          {ordenes.length === 0 ? (
            <div className="text-center py-16 bg-white/[0.02] border border-white/5 rounded-xl">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-mika-cream/20 mx-auto mb-4">
                <path d="M21 8h-1M21 16h-1M2 8h1M2 16h1M6 4v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2z"></path>
                <line x1="6" y1="12" x2="18" y2="12"></line>
              </svg>
              <p className="text-mika-cream/40 text-sm font-light mb-4">
                Aún no has realizado ninguna compra.
              </p>
              <Link href="/shop" className="inline-block px-6 py-2 bg-mika-cream/10 text-mika-cream text-[10px] uppercase tracking-[0.2em] rounded hover:bg-mika-cream/20 transition-colors">
                Ir a la tienda
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {ordenes.map((orden) => (
                <div key={orden.id} className="bg-white/[0.02] border border-white/5 rounded-xl p-6 hover:border-white/10 transition-colors">
                  <div className="flex flex-col md:flex-row justify-between gap-4 border-b border-white/5 pb-4 mb-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-mika-cream/40 mb-1">Orden #{orden.id.split('-')[0]}</p>
                      <p className="text-sm text-mika-cream/80">{new Date(orden.created_at).toLocaleDateString('es-AR', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                    <div className="flex flex-col md:items-end gap-2">
                      <p className="font-heading text-lg text-mika-cream">{formatPrice(orden.total)}</p>
                      <div className="flex gap-2">
                        <span className="px-3 py-1 bg-white/5 rounded text-[10px] uppercase tracking-[0.1em] text-mika-cream/60">
                          {orden.metodo_pago}
                        </span>
                        <span className={`px-3 py-1 rounded text-[10px] uppercase tracking-[0.1em] ${
                          orden.estado === 'pagado' ? 'bg-mika-success/10 text-mika-success' :
                          orden.estado === 'pendiente' ? 'bg-mika-accent/10 text-mika-accent' :
                          orden.estado === 'enviado' ? 'bg-[#009EE3]/10 text-[#009EE3]' :
                          'bg-mika-error/10 text-mika-error'
                        }`}>
                          {orden.estado}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {orden.orden_items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/5 rounded relative flex-shrink-0 overflow-hidden">
                          {item.productos?.imagen_url ? (
                            <Image src={item.productos.imagen_url} alt={item.productos.nombre} fill className="object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="text-[8px] text-mika-cream/30">Sin img</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-mika-cream/90">{item.productos?.nombre || 'Producto eliminado'}</p>
                          <p className="text-[11px] text-mika-cream/40">{item.cantidad} x {formatPrice(item.precio_unitario)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
