import { supabase } from '@/lib/supabase';
import type { Producto } from '@/lib/types';
import HeroBanner from '@/components/HeroBanner';
import ProductGrid from '@/components/ProductGrid';

async function getProductosDestacados(): Promise<Producto[]> {
  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(8);

  if (error) {
    console.error('Error fetching productos:', error);
    return [];
  }

  return data || [];
}

export default async function HomePage() {
  const productos = await getProductosDestacados();

  return (
    <>
      <HeroBanner />

      {/* Featured Products Section */}
      <section className="py-20 lg:py-28 px-6 lg:px-8" id="productos-destacados">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <p className="text-[10px] uppercase tracking-[0.4em] text-mika-taupe/60 mb-4 font-light">
              Colección
            </p>
            <h2 className="font-heading text-3xl lg:text-4xl text-mika-cream tracking-[0.05em]">
              Productos Destacados
            </h2>
            <div className="line-separator" />
          </div>

          <ProductGrid productos={productos} />
        </div>
      </section>

      {/* Brand Story Teaser */}
      <section className="py-20 lg:py-28 px-6 lg:px-8 bg-mika-brown/30" id="brand-teaser">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[10px] uppercase tracking-[0.4em] text-mika-taupe/60 mb-6 font-light">
            Sobre nosotros
          </p>
          <blockquote className="font-heading text-2xl lg:text-3xl text-mika-cream/80 italic font-light leading-relaxed tracking-wide">
            &ldquo;Cada vela que creamos lleva la intención de iluminar no solo un espacio, sino un momento.&rdquo;
          </blockquote>
          <div className="line-separator" />
          <p className="text-sm text-mika-cream/40 font-light">
            MIKA — Artes en Velas y Yeso
          </p>
        </div>
      </section>
    </>
  );
}
