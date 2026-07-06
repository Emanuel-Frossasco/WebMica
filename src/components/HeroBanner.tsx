import Link from 'next/link';

export default function HeroBanner() {
  return (
    <section className="relative min-h-[70vh] lg:min-h-[80vh] flex items-center justify-center overflow-hidden" id="hero-banner">
      {/* Layered Background */}
      <div className="absolute inset-0">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-mika-brown-dark via-mika-brown to-mika-brown-dark" />
        
        {/* Decorative warm glow circles */}
        <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] rounded-full bg-mika-brown-medium/15 blur-[120px]" />
        <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] rounded-full bg-mika-accent/8 blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-mika-taupe/8 blur-[150px]" />
      </div>

      {/* Subtle grid pattern overlay */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: 'linear-gradient(rgba(228,213,195,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(228,213,195,0.3) 1px, transparent 1px)',
        backgroundSize: '80px 80px'
      }} />

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-3xl mx-auto py-16">
        {/* Small decorative element */}
        <div className="flex items-center justify-center gap-4 mb-8 animate-fade-in">
          <div className="w-8 h-px bg-mika-taupe/40" />
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-mika-taupe/50">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 1.74.5 3.37 1.41 4.84.95 1.54 2.2 2.86 3.16 4.4.47.75.81 1.45 1.17 2.26.1.24.35.5.76.5s.66-.26.76-.5c.36-.81.7-1.51 1.17-2.26.96-1.54 2.21-2.86 3.16-4.4C17.5 12.37 18 10.74 18 9c0-3.87-3.13-7-7-7z" />
          </svg>
          <div className="w-8 h-px bg-mika-taupe/40" />
        </div>

        <p className="text-[10px] uppercase tracking-[0.4em] text-mika-taupe mb-6 animate-fade-in delay-1 font-light">
          Artesanía & Diseño
        </p>

        <h1 className="text-4xl sm:text-5xl lg:text-7xl text-mika-cream tracking-[0.04em] leading-[1.15] mb-3 text-center animate-fade-in-up delay-2" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 300 }}>
          Creaciones únicas
        </h1>
        <p className="text-3xl sm:text-4xl lg:text-5xl text-mika-taupe tracking-[0.04em] leading-[1.2] mb-8 text-center animate-fade-in-up delay-3" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 300, fontStyle: 'italic' }}>
          en cera y yeso
        </p>

        <p 
          className="text-sm text-mika-cream/50 font-light mx-auto mb-14 leading-relaxed text-center w-full animate-fade-in delay-3"
          style={{ textAlign: 'center' }}
        >
          Cada pieza es pensada y creada a mano,<br/>
          con dedicación, para llevar calidez y estilo a tu hogar.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in delay-4">
          <Link href="/shop" className="btn-primary" id="hero-cta-primary">
            Explorar Colección
          </Link>
          <Link href="/nosotros" className="btn-outline" id="hero-cta-secondary">
            Nuestra Historia
          </Link>
        </div>
      </div>

      {/* Bottom fade to next section */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-mika-brown-dark to-transparent" />
    </section>
  );
}
