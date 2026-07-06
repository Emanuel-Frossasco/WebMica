import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contacto — MIKA | Artes en Velas y Yeso',
  description: 'Contactanos para consultas, pedidos especiales o información sobre nuestras creaciones artesanales.',
};

export default function ContactoPage() {
  return (
    <section className="py-16 lg:py-24 px-6 lg:px-8" id="contacto-page">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <p className="text-[10px] uppercase tracking-[0.4em] text-mika-taupe/60 mb-4 font-light">
            Hablemos
          </p>
          <h1 className="font-heading text-4xl lg:text-5xl text-mika-cream tracking-[0.05em]">
            Contacto
          </h1>
          <div className="line-separator" />
          <p className="text-sm text-mika-cream/40 font-light max-w-lg mx-auto">
            ¿Tenés una consulta, un pedido especial o simplemente querés saludar? Escribinos.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Contact Form */}
          <div className="animate-fade-in-up opacity-0 stagger-1">
            <form className="space-y-6" id="contact-form">
              <div>
                <label htmlFor="nombre" className="block text-[11px] uppercase tracking-[0.2em] text-mika-cream/50 mb-2 font-light">
                  Nombre
                </label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  className="admin-input"
                  placeholder="Tu nombre"
                  required
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-[11px] uppercase tracking-[0.2em] text-mika-cream/50 mb-2 font-light">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="admin-input"
                  placeholder="tu@email.com"
                  required
                />
              </div>

              <div>
                <label htmlFor="mensaje" className="block text-[11px] uppercase tracking-[0.2em] text-mika-cream/50 mb-2 font-light">
                  Mensaje
                </label>
                <textarea
                  id="mensaje"
                  name="mensaje"
                  rows={5}
                  className="admin-input resize-none"
                  placeholder="Contanos en qué podemos ayudarte..."
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-mika-cream text-mika-brown-dark text-[11px] uppercase tracking-[0.25em] font-light
                           hover:bg-mika-cream-light transition-colors duration-300 rounded-md"
                id="contact-submit"
              >
                Enviar Mensaje
              </button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="animate-fade-in-up opacity-0 stagger-2 space-y-10">
            <div>
              <h3 className="text-[10px] uppercase tracking-[0.3em] text-mika-cream/40 mb-4 font-light">
                Redes Sociales
              </h3>
              <a
                href="https://instagram.com/mika.artes"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-mika-cream/60 hover:text-mika-cream transition-colors group"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="group-hover:scale-110 transition-transform">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
                <span className="text-sm font-light">@mika.artes</span>
              </a>
            </div>

            <div>
              <h3 className="text-[10px] uppercase tracking-[0.3em] text-mika-cream/40 mb-4 font-light">
                Ubicación
              </h3>
              <p className="text-sm text-mika-cream/60 font-light leading-relaxed">
                Villa Carlos Paz, Córdoba, Argentina
              </p>
            </div>

            <div>
              <h3 className="text-[10px] uppercase tracking-[0.3em] text-mika-cream/40 mb-4 font-light">
                Horarios
              </h3>
              <p className="text-sm text-mika-cream/60 font-light leading-relaxed">
                Lunes a Viernes: 10:00 – 18:00<br />
                Sábados: 10:00 – 14:00
              </p>
            </div>

            <div className="pt-6 border-t border-white/5">
              <p className="text-xs text-mika-cream/30 font-light leading-relaxed">
                Para pedidos mayoristas o personalizados, escribinos por Instagram o completá el formulario indicando los detalles.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
