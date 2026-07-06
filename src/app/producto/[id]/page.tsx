import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import PDPAddToCart from '@/components/PDPAddToCart';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

function formatPrice(precio: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(precio);
}

export async function generateMetadata({ params }: PageProps) {
  const resolvedParams = await params;
  const { data } = await supabase.from('productos').select('nombre, descripcion').eq('id', resolvedParams.id).single();
  
  if (!data) return { title: 'Producto no encontrado' };

  return {
    title: `${data.nombre} | MIKA`,
    description: data.descripcion || `Comprá ${data.nombre} en MIKA. Artes en Velas y Yeso.`,
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  
  const { data: producto, error } = await supabase
    .from('productos')
    .select('*')
    .eq('id', resolvedParams.id)
    .single();

  if (error || !producto) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-mika-brown-dark pt-32 pb-24 px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Breadcrumb */}
        <nav className="text-[10px] uppercase tracking-[0.2em] text-mika-cream/40 mb-10">
          <Link href="/" className="hover:text-mika-cream transition-colors">Inicio</Link>
          <span className="mx-3">/</span>
          <Link href="/shop" className="hover:text-mika-cream transition-colors">Shop</Link>
          <span className="mx-3">/</span>
          <span className="text-mika-cream/80">{producto.nombre}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Columna 1: Imagen */}
          <div className="relative aspect-[4/5] w-full bg-mika-brown/30 rounded-lg overflow-hidden animate-fade-in-up">
            {producto.imagen_url ? (
              <Image 
                src={producto.imagen_url} 
                alt={producto.nombre}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-mika-cream/20 uppercase tracking-widest text-xs">Sin imagen</span>
              </div>
            )}
            
            {producto.stock <= 3 && producto.stock > 0 && (
              <span className="absolute top-4 left-4 px-4 py-1.5 bg-mika-accent/90 text-mika-brown-dark text-[10px] uppercase tracking-[0.2em] rounded-full font-bold">
                ¡Últimas {producto.stock}!
              </span>
            )}
          </div>

          {/* Columna 2: Info del Producto */}
          <div className="flex flex-col justify-center animate-fade-in-up stagger-1">
            <div className="mb-2">
              <span className="text-[10px] uppercase tracking-[0.3em] text-mika-taupe border border-mika-taupe/30 px-3 py-1 rounded-full">
                {producto.categoria}
              </span>
            </div>

            <h1 className="font-heading text-4xl lg:text-5xl text-mika-cream tracking-wide mt-6 mb-4">
              {producto.nombre}
            </h1>
            
            <p className="text-2xl text-mika-cream/90 font-light tracking-wider mb-8">
              {formatPrice(producto.precio)}
            </p>

            <div className="h-[1px] w-full bg-white/10 mb-8" />

            <div className="prose prose-invert prose-sm text-mika-cream/60 font-light leading-relaxed mb-10">
              <p>{producto.descripcion}</p>
            </div>

            {/* Componente Cliente para agregar al carrito */}
            <PDPAddToCart producto={producto} />

            {/* Beneficios estáticos */}
            <div className="mt-12 grid grid-cols-2 gap-6 pt-10 border-t border-white/5">
              <div className="flex flex-col gap-2">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-mika-cream/40">
                  <rect x="3" y="8" width="18" height="12" rx="2" ry="2"></rect>
                  <path d="M16 8V6a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"></path>
                </svg>
                <p className="text-[11px] text-mika-cream/50 uppercase tracking-widest">Hecho a mano</p>
              </div>
              <div className="flex flex-col gap-2">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-mika-cream/40">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                </svg>
                <p className="text-[11px] text-mika-cream/50 uppercase tracking-widest">Envíos a todo el país</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
