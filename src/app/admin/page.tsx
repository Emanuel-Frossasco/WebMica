'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { Producto } from '@/lib/types';
import Image from 'next/image';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

const supabase = createClient();

function formatPrice(precio: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(precio);
}

interface Orden {
  id: string;
  created_at: string;
  user_id: string;
  total: number;
  estado: 'pendiente' | 'pagado' | 'enviado' | 'cancelado';
  metodo_pago: string;
  datos_envio: {
    nombre: string;
    apellido: string;
    email: string;
    telefono: string;
    direccion: string;
    ciudad: string;
    codigoPostal: string;
  };
  costo_envio: number;
  proveedor_envio: string;
  numero_seguimiento: string | null;
}

interface Egreso {
  id: string;
  created_at: string;
  monto: number;
  descripcion: string;
  categoria: string;
}

export default function AdminPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'metricas' | 'ordenes' | 'productos'>('metricas');
  
  // Datos
  const [productos, setProductos] = useState<Producto[]>([]);
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [egresos, setEgresos] = useState<Egreso[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Estados de carga
  const [uploadingProducto, setUploadingProducto] = useState(false);
  const [procesandoOrden, setProcesandoOrden] = useState<string | null>(null);
  const [uploadingEgreso, setUploadingEgreso] = useState(false);

  // Formulario de Productos
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [categoria, setCategoria] = useState('Velas');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Formulario de Egresos
  const [montoEgreso, setMontoEgreso] = useState('');
  const [descripcionEgreso, setDescripcionEgreso] = useState('');

  const fetchProductos = useCallback(async () => {
    const { data, error } = await supabase.from('productos').select('*').order('created_at', { ascending: false });
    if (!error && data) setProductos(data);
  }, []);

  const fetchOrdenes = useCallback(async () => {
    const { data, error } = await supabase.from('ordenes').select('*').order('created_at', { ascending: false });
    if (!error && data) setOrdenes(data);
  }, []);

  const fetchEgresos = useCallback(async () => {
    const { data, error } = await supabase.from('egresos').select('*').order('created_at', { ascending: false });
    if (!error && data) setEgresos(data);
  }, []);

  // Check auth & fetch data
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/admin/login');
        return;
      }
      await Promise.all([fetchProductos(), fetchOrdenes(), fetchEgresos()]);
      setLoading(false);
    };
    checkAuth();
  }, [router, fetchProductos, fetchOrdenes, fetchEgresos]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/admin/login');
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  // --- LÓGICA DE EGRESOS ---
  const handleAddEgreso = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadingEgreso(true);
    try {
      const { error } = await supabase.from('egresos').insert([{
        monto: parseFloat(montoEgreso),
        descripcion: descripcionEgreso,
        categoria: 'Insumos'
      }]);
      if (error) throw error;
      showMessage('success', 'Gasto cargado correctamente');
      setMontoEgreso('');
      setDescripcionEgreso('');
      await fetchEgresos();
    } catch (err: unknown) {
      console.error('Error subiendo egreso:', err);
      showMessage('error', 'Error al cargar el gasto');
    } finally {
      setUploadingEgreso(false);
    }
  };

  const handleDeleteEgreso = async (id: string) => {
    if (!window.confirm('¿Borrar este egreso?')) return;
    const { error } = await supabase.from('egresos').delete().eq('id', id);
    if (!error) {
      showMessage('success', 'Egreso eliminado');
      await fetchEgresos();
    }
  };

  // --- LÓGICA DE PRODUCTOS ---
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadingProducto(true);

    try {
      let imagen_url = '';
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('productos').upload(fileName, imageFile);
        if (uploadError) throw new Error(`Error al subir imagen: ${uploadError.message}`);
        const { data: { publicUrl } } = supabase.storage.from('productos').getPublicUrl(fileName);
        imagen_url = publicUrl;
      } else {
        throw new Error('Debes seleccionar una imagen');
      }

      const { error: insertError } = await supabase.from('productos').insert([{
        nombre,
        descripcion,
        precio: parseFloat(precio),
        stock: parseInt(stock),
        categoria,
        imagen_url,
      }]);

      if (insertError) throw insertError;
      
      showMessage('success', 'Producto agregado con éxito');
      setNombre(''); setDescripcion(''); setPrecio(''); setStock(''); setImageFile(null); setImagePreview(null);
      await fetchProductos();
    } catch (err: unknown) {
      if (err instanceof Error) {
        showMessage('error', err.message);
      } else {
        showMessage('error', 'Error desconocido');
      }
    } finally {
      setUploadingProducto(false);
    }
  };

  const handleDeleteProducto = async (id: string) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este producto?')) return;
    const { error } = await supabase.from('productos').delete().eq('id', id);
    if (error) showMessage('error', 'Error al eliminar');
    else {
      showMessage('success', 'Producto eliminado');
      await fetchProductos();
    }
  };

  // --- LÓGICA DE ÓRDENES ---
  const handleMarcarPagado = async (orden: Orden) => {
    setProcesandoOrden(orden.id);
    const { error } = await supabase.from('ordenes').update({ estado: 'pagado' }).eq('id', orden.id);
    setProcesandoOrden(null);
    if (error) {
      showMessage('error', 'Error al actualizar la orden');
    } else {
      showMessage('success', '¡Orden marcada como pagada!');
      await fetchOrdenes();
    }
  };

  const handleMarcarEnviado = async (orden: Orden) => {
    const codigo = window.prompt('Ingresá el Código de Seguimiento (Correo Argentino o Andreani):');
    if (!codigo) return; // Canceló

    setProcesandoOrden(orden.id);
    const { error } = await supabase.from('ordenes').update({ 
      estado: 'enviado',
      numero_seguimiento: codigo
    }).eq('id', orden.id);
    
    setProcesandoOrden(null);

    if (error) {
      showMessage('error', 'Error al guardar el envío');
      return;
    }

    showMessage('success', '¡Orden despachada!');
    await fetchOrdenes();

    if (window.confirm('¿Querés mandarle el mensaje por WhatsApp al cliente ahora?')) {
      const mensaje = `¡Hola ${orden.datos_envio.nombre}! 👋 Tu pedido de WebMica ya está en camino 🚚.\n\nElegiste ${orden.proveedor_envio === 'correo_argentino' ? 'Correo Argentino' : 'Andreani'}.\nTu número de seguimiento es: *${codigo}*\n\n¡Gracias por tu compra! ✨`;
      const url = `https://wa.me/${orden.datos_envio.telefono.replace(/\D/g, '')}?text=${encodeURIComponent(mensaje)}`;
      window.open(url, '_blank');
    } else if (window.confirm('¿Querés mandarle un Email?')) {
      const subject = `Tu pedido de WebMica está en camino 🚚`;
      const body = `¡Hola ${orden.datos_envio.nombre}!\n\nTu pedido de WebMica ya fue despachado a través de ${orden.proveedor_envio === 'correo_argentino' ? 'Correo Argentino' : 'Andreani'}.\n\nTu número de seguimiento es: ${codigo}\n\n¡Gracias por tu compra!\nSaludos,\nMica.`;
      const url = `mailto:${orden.datos_envio.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.open(url, '_blank');
    }
  };

  const handleDeleteOrden = async (id: string) => {
    if (!window.confirm('¡ATENCIÓN! ¿Estás segura de que deseas eliminar esta orden de forma permanente? Esto no se puede deshacer.')) return;
    setProcesandoOrden(id);
    const { error } = await supabase.from('ordenes').delete().eq('id', id);
    setProcesandoOrden(null);
    if (error) showMessage('error', 'Error al eliminar la orden');
    else {
      showMessage('success', 'Orden eliminada permanentemente');
      await fetchOrdenes();
    }
  };

  // --- MÉTRICAS CÁLCULOS ---
  const ingresosTotales = ordenes
    .filter(o => o.estado === 'pagado' || o.estado === 'enviado')
    .reduce((acc, curr) => acc + Number(curr.total), 0);
  
  const egresosTotales = egresos.reduce((acc, curr) => acc + Number(curr.monto), 0);
  const gananciaNeta = ingresosTotales - egresosTotales;

  const pendientesCount = ordenes.filter(o => o.estado === 'pendiente').length;

  const productosSinStock = productos.filter(p => p.stock <= 5);

  // --- PREPARAR DATOS DEL GRÁFICO ---
  // Agrupar ingresos y egresos por fecha (DD/MM)
  const chartDataMap: Record<string, { name: string, Ingresos: number, Egresos: number }> = {};

  ordenes.filter(o => o.estado === 'pagado' || o.estado === 'enviado').forEach(o => {
    const date = new Date(o.created_at).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' });
    if (!chartDataMap[date]) chartDataMap[date] = { name: date, Ingresos: 0, Egresos: 0 };
    chartDataMap[date].Ingresos += Number(o.total);
  });

  egresos.forEach(e => {
    const date = new Date(e.created_at).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' });
    if (!chartDataMap[date]) chartDataMap[date] = { name: date, Ingresos: 0, Egresos: 0 };
    chartDataMap[date].Egresos += Number(e.monto);
  });

  // Convertir a array y ordenar cronológicamente (asumiendo formato DD/MM)
  const chartData = Object.values(chartDataMap).sort((a, b) => {
    const [dayA, monthA] = a.name.split('/');
    const [dayB, monthB] = b.name.split('/');
    return new Date(2024, Number(monthA) - 1, Number(dayA)).getTime() - new Date(2024, Number(monthB) - 1, Number(dayB)).getTime();
  });

  if (loading) {
    return <div className="min-h-screen pt-32 pb-20 bg-mika-brown-dark flex justify-center text-mika-cream">Cargando tu imperio...</div>;
  }

  return (
    <div className="min-h-screen pt-24 pb-20 px-6 lg:px-8 bg-mika-brown-dark">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h1 className="font-heading text-4xl text-mika-cream tracking-wide">Panel de Control</h1>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-mika-error/20 text-mika-error border border-mika-error/30 rounded transition-colors text-xs uppercase tracking-widest"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Cerrar Sesión
          </button>
        </div>

        {message && (
          <div className={`p-4 rounded-lg mb-8 ${message.type === 'success' ? 'bg-mika-success/20 text-mika-success border-mika-success/50' : 'bg-mika-error/20 text-mika-error border-mika-error/50'} border`}>
            {message.text}
          </div>
        )}

        {/* TABS */}
        <div className="flex gap-4 mb-8 border-b border-white/10 overflow-x-auto pb-4">
          <button 
            onClick={() => setActiveTab('metricas')}
            className={`px-6 py-2 uppercase tracking-widest text-xs rounded-t-lg transition-colors ${activeTab === 'metricas' ? 'bg-white/10 text-mika-cream border-b-2 border-mika-cream' : 'text-mika-cream/50 hover:bg-white/5'}`}
          >
            Métricas y Egresos
          </button>
          <button 
            onClick={() => setActiveTab('ordenes')}
            className={`px-6 py-2 uppercase tracking-widest text-xs rounded-t-lg transition-colors ${activeTab === 'ordenes' ? 'bg-white/10 text-mika-cream border-b-2 border-mika-cream' : 'text-mika-cream/50 hover:bg-white/5'}`}
          >
            Órdenes {pendientesCount > 0 && <span className="bg-mika-error text-white px-2 py-0.5 rounded-full ml-2">{pendientesCount}</span>}
          </button>
          <button 
            onClick={() => setActiveTab('productos')}
            className={`px-6 py-2 uppercase tracking-widest text-xs rounded-t-lg transition-colors ${activeTab === 'productos' ? 'bg-white/10 text-mika-cream border-b-2 border-mika-cream' : 'text-mika-cream/50 hover:bg-white/5'}`}
          >
            Catálogo
          </button>
        </div>

        {/* TAB: MÉTRICAS Y EGRESOS */}
        {activeTab === 'metricas' && (
          <div className="space-y-8 animate-fade-in-up">
            
            {/* ALERTAS DE STOCK */}
            {productosSinStock.length > 0 && (
              <div className="bg-mika-error/10 border border-mika-error/50 p-6 rounded-lg">
                <h3 className="text-mika-error font-bold flex items-center gap-2 mb-4">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                  Alerta de Stock Bajo
                </h3>
                <ul className="list-disc list-inside text-mika-cream/80 text-sm space-y-1">
                  {productosSinStock.map(p => (
                    <li key={p.id}><strong>{p.nombre}</strong> (Quedan {p.stock} unidades)</li>
                  ))}
                </ul>
              </div>
            )}

            {/* TARJETAS DE RESUMEN */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white/5 border border-white/10 p-6 rounded-lg text-center">
                <p className="text-mika-success/80 text-xs uppercase tracking-widest mb-2">Ingresos Totales</p>
                <p className="text-3xl font-heading text-mika-success">{formatPrice(ingresosTotales)}</p>
              </div>
              <div className="bg-white/5 border border-white/10 p-6 rounded-lg text-center">
                <p className="text-mika-error/80 text-xs uppercase tracking-widest mb-2">Egresos (Gastos)</p>
                <p className="text-3xl font-heading text-mika-error">{formatPrice(egresosTotales)}</p>
              </div>
              <div className="bg-white/5 border border-white/10 p-6 rounded-lg text-center">
                <p className="text-mika-cream/50 text-xs uppercase tracking-widest mb-2">Ganancia Neta</p>
                <p className="text-3xl font-heading text-mika-cream">{formatPrice(gananciaNeta)}</p>
              </div>
            </div>

            {/* GRÁFICO RECHARTS */}
            <div className="bg-white/5 border border-white/10 p-6 rounded-lg">
              <h3 className="text-mika-cream font-heading text-xl mb-6">Rendimiento</h3>
              {chartData.length > 0 ? (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" />
                      <XAxis dataKey="name" stroke="#ffffff80" fontSize={12} />
                      <YAxis stroke="#ffffff80" fontSize={12} tickFormatter={(val) => '$' + val} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#2d2522', borderColor: '#ffffff1a', color: '#fff' }}
                        itemStyle={{ color: '#fff' }}
                        formatter={(value: number) => formatPrice(value)}
                      />
                      <Legend />
                      <Bar dataKey="Ingresos" fill="#a89a8e" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Egresos" fill="#b97c7c" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-mika-cream/50 text-center py-10">Aún no hay datos suficientes para graficar.</p>
              )}
            </div>

            {/* SECCIÓN CARGAR EGRESOS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-mika-brown/30 border border-white/10 p-6 rounded-lg">
                <h3 className="text-mika-cream font-heading text-lg mb-6 border-b border-white/10 pb-4">
                  Registrar Gasto (Egreso)
                </h3>
                <form onSubmit={handleAddEgreso} className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-mika-cream/50 mb-2">Monto ($)</label>
                    <input required type="number" min="1" step="0.01" value={montoEgreso} onChange={e => setMontoEgreso(e.target.value)} placeholder="Ej: 15000" className="w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-mika-cream/50 mb-2">Descripción</label>
                    <input required type="text" value={descripcionEgreso} onChange={e => setDescripcionEgreso(e.target.value)} placeholder="Ej: Compra de Cera de Soja x10kg" className="w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30" />
                  </div>
                  <button type="submit" disabled={uploadingEgreso} className="w-full bg-mika-cream text-mika-brown-dark py-3 rounded text-xs uppercase tracking-widest font-bold hover:bg-mika-cream-light transition-colors disabled:opacity-50 mt-6">
                    {uploadingEgreso ? 'Guardando...' : 'Cargar Gasto'}
                  </button>
                </form>
              </div>

              <div className="bg-white/5 border border-white/10 p-6 rounded-lg max-h-96 overflow-y-auto">
                <h3 className="text-mika-cream font-heading text-lg mb-6 border-b border-white/10 pb-4">
                  Últimos Gastos
                </h3>
                {egresos.length === 0 ? (
                  <p className="text-mika-cream/50 text-sm">No cargaste ningún gasto todavía.</p>
                ) : (
                  <ul className="space-y-3">
                    {egresos.map(egreso => (
                      <li key={egreso.id} className="flex justify-between items-center bg-white/5 p-3 rounded border border-white/5">
                        <div>
                          <p className="text-mika-cream text-sm font-medium">{egreso.descripcion}</p>
                          <p className="text-mika-cream/50 text-[10px]">{new Date(egreso.created_at).toLocaleDateString('es-AR')}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-mika-error font-medium">{formatPrice(egreso.monto)}</span>
                          <button onClick={() => handleDeleteEgreso(egreso.id)} className="text-mika-error/50 hover:text-mika-error" title="Borrar">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"></path></svg>
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

          </div>
        )}

        {/* TAB: ÓRDENES */}
        {activeTab === 'ordenes' && (
          <div className="space-y-6 animate-fade-in-up">
            {ordenes.length === 0 ? (
              <p className="text-mika-cream/50 text-center py-10">Aún no hay órdenes registradas.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-mika-cream/50 text-xs uppercase tracking-widest">
                      <th className="p-4 font-light">Fecha</th>
                      <th className="p-4 font-light">Cliente</th>
                      <th className="p-4 font-light">Total</th>
                      <th className="p-4 font-light">Pago</th>
                      <th className="p-4 font-light">Envío</th>
                      <th className="p-4 font-light">Estado</th>
                      <th className="p-4 font-light text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordenes.map((orden) => (
                      <tr key={orden.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="p-4 text-sm text-mika-cream/80">
                          {new Date(orden.created_at).toLocaleDateString('es-AR')}
                        </td>
                        <td className="p-4">
                          <p className="text-mika-cream text-sm">{orden.datos_envio.nombre} {orden.datos_envio.apellido}</p>
                          <p className="text-mika-cream/50 text-xs">{orden.datos_envio.ciudad} (CP: {orden.datos_envio.codigoPostal})</p>
                        </td>
                        <td className="p-4 text-mika-cream font-medium">
                          {formatPrice(orden.total)}
                        </td>
                        <td className="p-4 text-xs text-mika-cream/70 capitalize">
                          {orden.metodo_pago}
                        </td>
                        <td className="p-4 text-xs">
                          {orden.proveedor_envio ? (
                            <span className="bg-white/10 px-2 py-1 rounded">
                              {orden.proveedor_envio === 'correo_argentino' ? 'Correo Arg.' : 'Andreani'}
                            </span>
                          ) : (
                            <span className="text-mika-cream/30">-</span>
                          )}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 text-xs rounded uppercase tracking-wider
                            ${orden.estado === 'pendiente' ? 'bg-mika-error/20 text-mika-error' : ''}
                            ${orden.estado === 'pagado' ? 'bg-mika-success/20 text-mika-success' : ''}
                            ${orden.estado === 'enviado' ? 'bg-white/20 text-mika-cream' : ''}
                          `}>
                            {orden.estado}
                          </span>
                        </td>
                        <td className="p-4 text-right space-y-2">
                          {orden.estado === 'pendiente' && orden.metodo_pago === 'transferencia' && (
                            <button
                              onClick={() => handleMarcarPagado(orden)}
                              disabled={procesandoOrden === orden.id}
                              className="text-[10px] w-full block bg-mika-success text-white px-3 py-1.5 rounded hover:bg-mika-success/80 transition disabled:opacity-50"
                            >
                              Marcar Pagado
                            </button>
                          )}
                          {orden.estado === 'pagado' && (
                            <button
                              onClick={() => handleMarcarEnviado(orden)}
                              disabled={procesandoOrden === orden.id}
                              className="text-[10px] w-full block bg-mika-cream text-mika-brown-dark px-3 py-1.5 rounded hover:bg-mika-cream-light transition disabled:opacity-50"
                            >
                              Despachar
                            </button>
                          )}
                          {orden.estado === 'enviado' && orden.numero_seguimiento && (
                            <div className="text-[10px] w-full block bg-white/5 text-mika-cream/80 px-3 py-1.5 rounded border border-white/10">
                              Trk: {orden.numero_seguimiento}
                            </div>
                          )}
                          <button
                            onClick={() => handleDeleteOrden(orden.id)}
                            disabled={procesandoOrden === orden.id}
                            className="text-[10px] w-full block bg-transparent text-mika-error/50 hover:text-mika-error border border-mika-error/20 hover:border-mika-error px-3 py-1.5 rounded transition disabled:opacity-50"
                          >
                            Eliminar Orden
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB: PRODUCTOS */}
        {activeTab === 'productos' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 animate-fade-in-up">
            <div className="lg:col-span-1">
              <div className="bg-mika-brown/30 border border-white/10 p-6 rounded-lg">
                <h2 className="text-mika-cream text-xl font-heading mb-6 border-b border-white/10 pb-4">
                  Agregar Nuevo Producto
                </h2>
                
                <form onSubmit={handleSubmitProducto} className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-mika-cream/50 mb-2">Nombre de la vela</label>
                    <input required type="text" value={nombre} onChange={e => setNombre(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30" />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-widest text-mika-cream/50 mb-2">Descripción</label>
                    <textarea required value={descripcion} onChange={e => setDescripcion(e.target.value)} rows={3} className="w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-mika-cream/50 mb-2">Precio ($)</label>
                      <input required type="number" min="0" step="0.01" value={precio} onChange={e => setPrecio(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30" />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-mika-cream/50 mb-2">Stock</label>
                      <input required type="number" min="0" value={stock} onChange={e => setStock(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-widest text-mika-cream/50 mb-2">Categoría</label>
                    <select value={categoria} onChange={e => setCategoria(e.target.value)} className="w-full bg-mika-brown-dark border border-white/10 rounded px-4 py-2 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30">
                      <option value="Velas">Velas</option>
                      <option value="Accesorios">Accesorios</option>
                      <option value="Kits">Kits</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-widest text-mika-cream/50 mb-2">Imagen</label>
                    <input required type="file" accept="image/*" onChange={handleImageChange} className="w-full text-sm text-mika-cream/50 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-xs file:uppercase file:tracking-widest file:bg-mika-cream file:text-mika-brown-dark hover:file:bg-mika-cream-light" />
                    {imagePreview && (
                      <div className="mt-4 relative aspect-square w-32 rounded overflow-hidden border border-white/10">
                        <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                      </div>
                    )}
                  </div>

                  <button type="submit" disabled={uploadingProducto} className="w-full bg-mika-cream text-mika-brown-dark py-3 rounded text-xs uppercase tracking-widest font-bold hover:bg-mika-cream-light transition-colors disabled:opacity-50 mt-6">
                    {uploadingProducto ? 'Subiendo...' : 'Guardar Producto'}
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-2">
              <h2 className="text-mika-cream text-xl font-heading mb-6 border-b border-white/10 pb-4">
                Catálogo Actual
              </h2>
              {productos.length === 0 ? (
                <p className="text-mika-cream/50 text-sm">No hay productos cargados todavía.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {productos.map((producto) => (
                    <div key={producto.id} className="bg-white/5 border border-white/10 rounded-lg p-4 flex gap-4 items-center">
                      <div className="relative w-20 h-20 rounded overflow-hidden flex-shrink-0">
                        <Image src={producto.imagen_url} alt={producto.nombre} fill className="object-cover" />
                      </div>
                      <div className="flex-grow">
                        <h3 className="text-mika-cream text-sm font-medium">{producto.nombre}</h3>
                        <p className="text-mika-cream/50 text-xs mt-1">{formatPrice(producto.precio)} • {producto.stock} en stock</p>
                      </div>
                      <button 
                        onClick={() => handleDeleteProducto(producto.id)}
                        className="text-mika-error/50 hover:text-mika-error transition-colors p-2"
                        title="Eliminar producto"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
