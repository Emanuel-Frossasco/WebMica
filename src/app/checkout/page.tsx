'use client';

import { useState } from 'react';
import { useCart } from '@/components/CartProvider';
import Image from 'next/image';
import Link from 'next/link';

function formatPrice(precio: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(precio);
}

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const [metodoPago, setMetodoPago] = useState('transferencia');
  const [ordenCompletada, setOrdenCompletada] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    direccion: '',
    ciudad: '',
    provincia: '', // Lo dejamos como texto simple
    codigoPostal: '',
  });

  const [proveedorEnvio, setProveedorEnvio] = useState('');

  // Lógica de costo de envío por Código Postal (Despacho desde Carlos Paz)
  const obtenerPrecioBaseCP = (cpString: string) => {
    const cp = parseInt(cpString, 10);
    if (isNaN(cp) || cp < 1000 || cp > 9999) return null;

    if (cp >= 5000 && cp <= 5999) return 12000; // Córdoba
    if ((cp >= 2000 && cp <= 3399) || (cp >= 6000 && cp <= 6399)) return 18000; // Santa Fe, Entre Ríos, La Pampa
    if ((cp >= 1000 && cp <= 1999) || (cp >= 6400 && cp <= 7699)) return 24000; // CABA y Provincia de Buenos Aires
    if (cp >= 8300 && cp <= 9499) return 32000; // Patagonia (Neuquén, Río Negro, Chubut, SC, TDF)
    return 28000; // Resto del país (Cuyo, Norte)
  };

  const calcularCostoEnvio = () => {
    if (!proveedorEnvio || !formData.codigoPostal) return 0;
    
    const precioBase = obtenerPrecioBaseCP(formData.codigoPostal);
    if (precioBase === null) return 0; // CP Inválido o incompleto
    
    if (proveedorEnvio === 'correo_argentino') {
      return precioBase;
    }
    if (proveedorEnvio === 'andreani') {
      return Math.round(precioBase * 1.15); // +15%
    }
    return 0;
  };

  const costoEnvio = calcularCostoEnvio();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          formData,
          metodoPago,
          proveedorEnvio, // Enviamos el proveedor seleccionado
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Ocurrió un error al procesar tu compra.');
      }

      // Si es MercadoPago, nos devuelve la URL de pago
      if (metodoPago === 'mercadopago' && data.url) {
        window.location.href = data.url;
        return; // No limpiamos el carrito todavía, lo limpiaremos después del pago
      }

      // Si es transferencia, completamos acá
      setOrdenCompletada(true);
      clearCart();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  if (ordenCompletada) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-6 flex items-center justify-center bg-mika-brown-dark" id="checkout-success-page">
        <div className="max-w-md w-full bg-mika-brown/30 border border-mika-cream/10 p-10 rounded-xl text-center animate-fade-in-up">
          <div className="w-20 h-20 bg-mika-cream/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-mika-cream">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <h1 className="font-heading text-3xl text-mika-cream tracking-wide mb-4">
            ¡Gracias por tu compra!
          </h1>
          {metodoPago === 'transferencia' ? (
            <div className="bg-black/20 p-6 rounded-lg text-left mb-8 border border-white/5 space-y-3 text-sm text-mika-cream/80">
              <p className="text-center font-medium text-mika-cream mb-4">Transferí el total de <span className="text-mika-success">{formatPrice((totalPrice * 0.9) + costoEnvio)}</span> a la siguiente cuenta:</p>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-mika-cream/50">Alias:</span>
                <strong className="text-mika-cream tracking-wider">MIKA.VELAS</strong>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-mika-cream/50">CBU/CVU:</span>
                <strong className="text-mika-cream tracking-wider">0000003100000000000000</strong>
              </div>
              <div className="flex justify-between pb-2">
                <span className="text-mika-cream/50">Titular:</span>
                <strong className="text-mika-cream">Micaela Frossasco</strong>
              </div>
              <p className="text-xs text-center text-mika-cream/50 mt-4 pt-4 border-t border-white/5">
                Por favor, enviá el comprobante de pago a nuestro WhatsApp para que despachemos tu pedido.
              </p>
            </div>
          ) : (
            <p className="text-mika-cream/60 font-light mb-8 text-sm">
              Hemos recibido tu pedido correctamente. En breve te enviaremos un correo electrónico con los detalles y el número de seguimiento.
            </p>
          )}
          <Link
            href="/shop"
            className="inline-block px-8 py-3 bg-mika-cream text-mika-brown-dark text-[11px] uppercase tracking-[0.25em] font-medium hover:bg-mika-cream-light transition-colors duration-300 rounded"
          >
            Volver a la tienda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 px-6 lg:px-8 bg-mika-brown-dark" id="checkout-page">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 text-center lg:text-left animate-fade-in">
          <h1 className="font-heading text-3xl lg:text-4xl text-mika-cream tracking-[0.05em] mb-2">
            Finalizar Compra
          </h1>
          <p className="text-[11px] uppercase tracking-[0.3em] text-mika-cream/40 font-light">
            Completá tus datos para el envío
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-12 items-start">
          
          {/* Columna Izquierda: Formulario (ocupa más espacio) */}
          <div className="w-full lg:w-3/5 space-y-8 animate-fade-in-up stagger-1">
            <form id="checkout-form" onSubmit={handleSubmit} className="bg-mika-brown/20 border border-white/5 rounded-xl p-6 lg:p-8 space-y-8">
              
              {/* Sección: Datos de Contacto */}
              <div>
                <h2 className="text-mika-cream text-sm uppercase tracking-[0.2em] font-light mb-5 border-b border-white/10 pb-3">
                  Datos de Contacto
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="block text-[10px] uppercase tracking-[0.15em] text-mika-cream/50">Nombre *</label>
                    <input required type="text" name="nombre" value={formData.nombre} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30 transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] uppercase tracking-[0.15em] text-mika-cream/50">Apellido *</label>
                    <input required type="text" name="apellido" value={formData.apellido} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30 transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] uppercase tracking-[0.15em] text-mika-cream/50">Email *</label>
                    <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30 transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] uppercase tracking-[0.15em] text-mika-cream/50">Teléfono *</label>
                    <input required type="tel" name="telefono" value={formData.telefono} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30 transition-colors" />
                  </div>
                </div>
              </div>

              {/* Sección: Envío */}
              <div>
                <h2 className="text-mika-cream text-sm uppercase tracking-[0.2em] font-light mb-5 border-b border-white/10 pb-3">
                  Dirección de Envío
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2 md:col-span-2">
                    <label className="block text-[10px] uppercase tracking-[0.15em] text-mika-cream/50">Dirección completa *</label>
                    <input required type="text" name="direccion" value={formData.direccion} onChange={handleChange} placeholder="Calle, número, piso, depto..." className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30 transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] uppercase tracking-[0.15em] text-mika-cream/50">Ciudad *</label>
                    <input required type="text" name="ciudad" value={formData.ciudad} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30 transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] uppercase tracking-[0.15em] text-mika-cream/50">Provincia *</label>
                    <input required type="text" name="provincia" value={formData.provincia} onChange={handleChange} placeholder="Ej: Córdoba" className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30 transition-colors" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="block text-[10px] uppercase tracking-[0.15em] text-mika-cream/50">Código Postal *</label>
                    <input required type="text" maxLength={4} name="codigoPostal" value={formData.codigoPostal} onChange={handleChange} placeholder="Ej: 5152" className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30 transition-colors" />
                  </div>
                </div>
              </div>

              {/* Sección: Proveedor de Envío */}
              <div className={obtenerPrecioBaseCP(formData.codigoPostal) === null ? 'opacity-50 pointer-events-none' : ''}>
                <h2 className="text-mika-cream text-sm uppercase tracking-[0.2em] font-light mb-5 border-b border-white/10 pb-3">
                  Método de Envío
                </h2>
                {obtenerPrecioBaseCP(formData.codigoPostal) === null && (
                  <p className="text-mika-error text-xs mb-4">Por favor, ingresá un Código Postal válido (4 números) para calcular los envíos.</p>
                )}
                <div className="space-y-4">
                  
                  {/* Opción 1: Correo Argentino */}
                  <label className={`flex items-start justify-between p-4 border rounded-lg cursor-pointer transition-colors ${proveedorEnvio === 'correo_argentino' ? 'border-mika-cream/50 bg-white/5' : 'border-white/10 bg-transparent hover:border-white/30'}`}>
                    <div className="flex items-start gap-4">
                      <div className="pt-1">
                        <input 
                          required
                          type="radio" 
                          name="proveedorEnvio" 
                          value="correo_argentino"
                          checked={proveedorEnvio === 'correo_argentino'}
                          onChange={(e) => setProveedorEnvio(e.target.value)}
                          className="accent-mika-cream w-4 h-4 cursor-pointer"
                        />
                      </div>
                      <div>
                        <h3 className="text-mika-cream font-medium tracking-wide">Correo Argentino</h3>
                        <p className="text-mika-cream/50 text-xs font-light mt-1">Envío estándar a domicilio.</p>
                      </div>
                    </div>
                    {obtenerPrecioBaseCP(formData.codigoPostal) !== null && (
                      <div className="text-mika-cream font-medium">
                        {formatPrice(obtenerPrecioBaseCP(formData.codigoPostal)!)}
                      </div>
                    )}
                  </label>

                  {/* Opción 2: Andreani */}
                  <label className={`flex items-start justify-between p-4 border rounded-lg cursor-pointer transition-colors ${proveedorEnvio === 'andreani' ? 'border-mika-cream/50 bg-white/5' : 'border-white/10 bg-transparent hover:border-white/30'}`}>
                    <div className="flex items-start gap-4">
                      <div className="pt-1">
                        <input 
                          required
                          type="radio" 
                          name="proveedorEnvio" 
                          value="andreani"
                          checked={proveedorEnvio === 'andreani'}
                          onChange={(e) => setProveedorEnvio(e.target.value)}
                          className="accent-mika-cream w-4 h-4 cursor-pointer"
                        />
                      </div>
                      <div>
                        <h3 className="text-mika-cream font-medium tracking-wide">Andreani</h3>
                        <p className="text-mika-cream/50 text-xs font-light mt-1">Envío rápido a domicilio.</p>
                      </div>
                    </div>
                    {obtenerPrecioBaseCP(formData.codigoPostal) !== null && (
                      <div className="text-mika-cream font-medium">
                        {formatPrice(Math.round(obtenerPrecioBaseCP(formData.codigoPostal)! * 1.15))}
                      </div>
                    )}
                  </label>
                  
                </div>
              </div>

              {/* Sección: Pago */}
              <div>
                <h2 className="text-mika-cream text-sm uppercase tracking-[0.2em] font-light mb-5 border-b border-white/10 pb-3">
                  Método de Pago
                </h2>
                <div className="space-y-4">
                  
                  {/* Opción 1: Transferencia */}
                  <label className={`flex items-start gap-4 p-4 border rounded-lg cursor-pointer transition-colors ${metodoPago === 'transferencia' ? 'border-mika-cream/50 bg-white/5' : 'border-white/10 bg-transparent hover:border-white/30'}`}>
                    <div className="pt-1">
                      <input 
                        type="radio" 
                        name="metodoPago" 
                        value="transferencia"
                        checked={metodoPago === 'transferencia'}
                        onChange={(e) => setMetodoPago(e.target.value)}
                        className="accent-mika-cream w-4 h-4 cursor-pointer"
                      />
                    </div>
                    <div>
                      <h3 className="text-mika-cream font-medium tracking-wide">Transferencia Bancaria</h3>
                      <p className="text-mika-cream/50 text-xs font-light mt-1">10% de descuento abonando por transferencia. Los datos se mostrarán al finalizar la compra.</p>
                    </div>
                  </label>

                  {/* Opción 2: MercadoPago */}
                  <label className={`flex items-start gap-4 p-4 border rounded-lg cursor-pointer transition-colors ${metodoPago === 'mercadopago' ? 'border-[#009EE3]/50 bg-white/5' : 'border-white/10 bg-transparent hover:border-white/30'}`}>
                    <div className="pt-1">
                      <input 
                        type="radio" 
                        name="metodoPago" 
                        value="mercadopago"
                        checked={metodoPago === 'mercadopago'}
                        onChange={(e) => setMetodoPago(e.target.value)}
                        className="accent-[#009EE3] w-4 h-4 cursor-pointer"
                      />
                    </div>
                    <div>
                      <h3 className="text-[#009EE3] font-medium tracking-wide">Mercado Pago</h3>
                      <p className="text-mika-cream/50 text-xs font-light mt-1">Tarjetas de crédito, débito o dinero en cuenta.</p>
                    </div>
                  </label>
                  
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                {error && (
                  <p className="text-mika-error text-sm font-light text-center mb-4 bg-mika-error/10 p-3 rounded">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={items.length === 0 || loading}
                  className="w-full py-4 bg-mika-cream text-mika-brown-dark text-[11px] uppercase tracking-[0.25em] font-medium hover:bg-mika-cream-light disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300 rounded"
                >
                  {loading ? 'Procesando...' : 'Confirmar Compra'}
                </button>
              </div>
            </form>
          </div>

          {/* Columna Derecha: Resumen de Compra */}
          <div className="w-full lg:w-2/5 lg:sticky lg:top-28 animate-fade-in-up stagger-2">
            <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
              <h2 className="font-heading text-lg text-mika-cream tracking-wide mb-6">
                Resumen de tu pedido
              </h2>
              
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 mb-6">
                {items.length === 0 ? (
                  <p className="text-mika-cream/40 text-sm font-light">No hay productos en tu carrito.</p>
                ) : (
                  items.map((item) => (
                    <div key={item.producto.id} className="flex gap-4 items-center">
                      <div className="w-16 h-16 bg-white/5 rounded-md relative flex-shrink-0 overflow-hidden">
                        {item.producto.imagen_url ? (
                          <Image src={item.producto.imagen_url} alt={item.producto.nombre} fill className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-[8px] text-mika-cream/30">Sin img</span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm text-mika-cream truncate">{item.producto.nombre}</h4>
                        <p className="text-xs text-mika-cream/50">Cant: {item.cantidad}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-mika-cream">{formatPrice(item.producto.precio * item.cantidad)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-3 pt-5 border-t border-white/10 text-sm font-light">
                <div className="flex justify-between text-mika-cream/70">
                  <span>Subtotal</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-mika-cream/70">
                  <span>Envío {proveedorEnvio && `(${proveedorEnvio === 'correo_argentino' ? 'Correo Argentino' : 'Andreani'})`}</span>
                  <span>{costoEnvio > 0 ? formatPrice(costoEnvio) : 'A calcular'}</span>
                </div>
                {metodoPago === 'transferencia' && (
                  <div className="flex justify-between text-mika-success">
                    <span>Descuento Transferencia (10%)</span>
                    <span>-{formatPrice(totalPrice * 0.1)}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-mika-cream font-medium text-lg pt-4 border-t border-white/10 mt-4">
                  <span>Total</span>
                  <span>
                    {metodoPago === 'transferencia' 
                      ? formatPrice((totalPrice * 0.9) + costoEnvio) 
                      : formatPrice(totalPrice + costoEnvio)}
                  </span>
                </div>
              </div>
              
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
