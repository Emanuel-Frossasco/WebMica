import type { Metadata } from 'next';
import { supabase } from '@/lib/supabase';
import type { Producto } from '@/lib/types';
import ProductGrid from '@/components/ProductGrid';
import ShopFilters from '@/components/ShopFilters';

export const metadata: Metadata = {
  title: 'Shop — MIKA | Artes en Velas y Yeso',
  description: 'Explorá nuestra colección completa de velas artesanales y figuras en yeso. Piezas únicas hechas a mano.',
};

interface PageProps {
  searchParams: Promise<{
    q?: string;
    cat?: string;
    sort?: string;
  }>;
}

async function getProductos(q?: string, cat?: string, sort?: string): Promise<Producto[]> {
  let query = supabase.from('productos').select('*');

  if (q) {
    query = query.ilike('nombre', `%${q}%`);
  }
  
  if (cat && cat !== 'todas') {
    query = query.eq('categoria', cat);
  }

  if (sort === 'nuevo') {
    query = query.order('created_at', { ascending: false });
  } else if (sort === 'mas_vendido') {
    query = query.order('stock', { ascending: true }); // Usamos el stock bajo como simulador de "más vendido"
  } else if (sort === 'precio_asc') {
    query = query.order('precio', { ascending: true });
  } else if (sort === 'precio_desc') {
    query = query.order('precio', { ascending: false });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching productos:', error);
    return [];
  }

  return data || [];
}

export default async function ShopPage({ searchParams }: PageProps) {
  const awaitedParams = await searchParams;
  const qStr = awaitedParams?.q;
  const catStr = awaitedParams?.cat;
  const sortStr = awaitedParams?.sort;

  const productos = await getProductos(qStr, catStr, sortStr);

  return (
    <section className="py-16 lg:py-24 px-6 lg:px-8" id="shop-page">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="text-center mb-16">
          <p className="text-[10px] uppercase tracking-[0.4em] text-mika-taupe/60 mb-4 font-light">
            Catálogo
          </p>
          <h1 className="font-heading text-4xl lg:text-5xl text-mika-cream tracking-[0.05em]">
            Nuestra Colección
          </h1>
          <div className="line-separator" />
          <p className="text-sm text-mika-cream/40 font-light max-w-lg mx-auto">
            Cada pieza es creada con dedicación artesanal, materiales de primera calidad y un diseño pensado para emocionar.
          </p>
        </div>

        {/* Filters & Search Info */}
        <ShopFilters />

        {/* Product Count */}
        {productos.length > 0 && (
          <p className="text-[10px] uppercase tracking-[0.3em] text-mika-cream/30 mb-8 font-light">
            {productos.length} {productos.length === 1 ? 'producto encontrado' : 'productos encontrados'}
          </p>
        )}

        <ProductGrid productos={productos} />
      </div>
    </section>
  );
}
