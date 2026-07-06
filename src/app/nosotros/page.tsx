import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Nosotros — MIKA | Artes en Velas y Yeso',
  description: 'Conocé la historia de MIKA. Somos un emprendimiento artesanal dedicado a crear velas y figuras en yeso que transforman espacios.',
};

export default function NosotrosPage() {
  return (
    <section className="py-16 lg:py-24 px-6 lg:px-8" id="nosotros-page">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <p className="text-[10px] uppercase tracking-[0.4em] text-mika-taupe/60 mb-4 font-light">
            Nuestra Historia
          </p>
          <h1 className="font-heading text-4xl lg:text-5xl text-mika-cream tracking-[0.05em]">
            Sobre MIKA
          </h1>
          <div className="line-separator" />
        </div>

        {/* Content */}
        <div className="space-y-16">
          {/* Story */}
          <div className="animate-fade-in-up opacity-0 stagger-1">
            <h2 className="font-heading text-2xl text-mika-cream/90 tracking-wide mb-6 text-center">
              El Origen
            </h2>
            <p className="text-mika-cream/50 font-light leading-relaxed text-center max-w-2xl mx-auto">
              MIKA nació de la pasión por crear piezas que cuenten historias. Cada vela, cada figura en yeso,
              es el resultado de un proceso artesanal cuidadoso, donde la creatividad se encuentra con
              la dedicación. Desde Villa Carlos Paz, Córdoba, Argentina, creamos para quienes buscan transformar sus espacios
              con calidez y diseño.
            </p>
          </div>

          {/* Divider */}
          <div className="flex items-center justify-center gap-6">
            <div className="w-24 h-px bg-gradient-to-r from-transparent to-mika-taupe/30" />
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-mika-taupe/40">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 1.74.5 3.37 1.41 4.84.95 1.54 2.2 2.86 3.16 4.4.47.75.81 1.45 1.17 2.26.1.24.35.5.76.5s.66-.26.76-.5c.36-.81.7-1.51 1.17-2.26.96-1.54 2.21-2.86 3.16-4.4C17.5 12.37 18 10.74 18 9c0-3.87-3.13-7-7-7z" />
            </svg>
            <div className="w-24 h-px bg-gradient-to-l from-transparent to-mika-taupe/30" />
          </div>

          {/* Values */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                title: 'Artesanal',
                description: 'Cada pieza es elaborada a mano con atención al detalle y amor por el oficio.',
                icon: (
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-mika-taupe/60">
                    <path d="M12 22s-8-4.5-8-11.8A8 8 0 0112 2a8 8 0 018 8.2c0 7.3-8 11.8-8 11.8z" />
                  </svg>
                ),
              },
              {
                title: 'Única',
                description: 'No hay dos piezas iguales. Cada creación tiene su propia personalidad y esencia.',
                icon: (
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-mika-taupe/60">
                    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                  </svg>
                ),
              },
              {
                title: 'Consciente',
                description: 'Usamos materiales de calidad, ceras naturales y fragancias cuidadosamente seleccionadas.',
                icon: (
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-mika-taupe/60">
                    <path d="M12 22c4-4 8-7.5 8-12a8 8 0 10-16 0c0 4.5 4 8 8 12z" />
                    <path d="M12 13a3 3 0 100-6 3 3 0 000 6z" />
                  </svg>
                ),
              },
            ].map((value) => (
              <div key={value.title} className="text-center animate-fade-in-up opacity-0 stagger-2">
                <div className="flex justify-center mb-4">{value.icon}</div>
                <h3 className="font-heading text-lg text-mika-cream/80 tracking-wide mb-3">
                  {value.title}
                </h3>
                <p className="text-sm text-mika-cream/40 font-light leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
