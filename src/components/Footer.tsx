import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 mt-auto">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start">
            <h3 className="font-heading text-2xl tracking-[0.1em] text-mika-cream mb-2">
              MIKA
            </h3>
            <p className="text-[10px] uppercase tracking-[0.3em] text-mika-cream/40 mb-6">
              Artes en Velas y Yeso
            </p>
            <div className="line-separator !mx-0 md:!mx-0" />
            <p className="text-sm text-mika-cream/40 font-light mt-4 text-center md:text-left leading-relaxed">
              Creaciones artesanales únicas que transforman espacios con calidez y elegancia.
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-col items-center">
            <h4 className="text-[10px] uppercase tracking-[0.3em] text-mika-cream/40 mb-6">
              Navegación
            </h4>
            <nav className="flex flex-col items-center gap-3">
              {[
                { href: '/shop', label: 'Shop' },
                { href: '/nosotros', label: 'Nosotros' },
                { href: '/contacto', label: 'Contacto' },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-mika-cream/50 hover:text-mika-cream transition-colors duration-300 font-light"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Contact */}
          <div className="flex flex-col items-center md:items-end">
            <h4 className="text-[10px] uppercase tracking-[0.3em] text-mika-cream/40 mb-6">
              Contacto
            </h4>
            <div className="flex flex-col items-center md:items-end gap-3">
              <a
                href="https://instagram.com/mika.artes"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-mika-cream/50 hover:text-mika-cream transition-colors duration-300 font-light flex items-center gap-2"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
                @mika.artes
              </a>
              <p className="text-sm text-mika-cream/50 font-light">
                Villa Carlos Paz, Córdoba, Argentina
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-mika-cream/30 tracking-wider font-light">
            © {new Date().getFullYear()} MIKA — Artes en Velas y Yeso. Todos los derechos reservados.
          </p>
          <p className="text-[11px] text-mika-cream/20 tracking-wider font-light">
            Hecho con amor a mano
          </p>
        </div>
      </div>
    </footer>
  );
}
