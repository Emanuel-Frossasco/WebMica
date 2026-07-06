import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { MercadoPagoConfig, Preference } from 'mercadopago';

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch {}
          },
        },
      }
    );

    // 1. Validar Sesión
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    // 2. Obtener datos del carrito y formulario
    const body = await request.json();
    const { items, formData, metodoPago, proveedorEnvio } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Carrito vacío' }, { status: 400 });
    }

    // 3. Validar precios reales desde la base de datos (seguridad)
    let totalReal = 0;
    const itemsProcesados = [];

    for (const item of items) {
      const { data: productoDB } = await supabase
        .from('productos')
        .select('id, precio, nombre, imagen_url')
        .eq('id', item.producto.id)
        .single();

      if (!productoDB) {
        return NextResponse.json({ error: `Producto no encontrado: ${item.producto.id}` }, { status: 404 });
      }

      totalReal += (productoDB.precio * item.cantidad);
      itemsProcesados.push({
        producto_id: productoDB.id,
        cantidad: item.cantidad,
        precio_unitario: productoDB.precio,
        nombre: productoDB.nombre,
        imagen_url: productoDB.imagen_url
      });
    }

    // Aplicar descuento por transferencia
    if (metodoPago === 'transferencia') {
      totalReal = totalReal * 0.9;
    }

    // Calcular costo de envío seguro en el servidor usando CP
    let costoEnvio = 0;
    if (proveedorEnvio && formData.codigoPostal) {
      const cp = parseInt(formData.codigoPostal, 10);
      let precioBase = 28000; // Default Cuyo/Norte
      
      if (!isNaN(cp) && cp >= 1000 && cp <= 9999) {
        if (cp >= 5000 && cp <= 5999) precioBase = 12000; // Córdoba
        else if ((cp >= 2000 && cp <= 3399) || (cp >= 6000 && cp <= 6399)) precioBase = 18000; // Centro
        else if ((cp >= 1000 && cp <= 1999) || (cp >= 6400 && cp <= 7699)) precioBase = 24000; // CABA y Buenos Aires
        else if (cp >= 8300 && cp <= 9499) precioBase = 32000; // Patagonia
      }

      if (proveedorEnvio === 'correo_argentino') {
        costoEnvio = precioBase;
      } else if (proveedorEnvio === 'andreani') {
        costoEnvio = Math.round(precioBase * 1.15); // +15%
      }
    }

    // Sumar envío al total final
    totalReal += costoEnvio;

    // 4. Crear la Orden en Supabase como PENDIENTE
    const { data: orden, error: ordenError } = await supabase
      .from('ordenes')
      .insert({
        user_id: session.user.id,
        total: totalReal,
        estado: 'pendiente',
        metodo_pago: metodoPago,
        datos_envio: formData,
        costo_envio: costoEnvio,
        proveedor_envio: proveedorEnvio || null
      })
      .select('id')
      .single();

    if (ordenError || !orden) {
      throw new Error(`Error al crear orden: ${ordenError?.message}`);
    }

    // 5. Insertar los items de la orden
    const ordenItemsData = itemsProcesados.map(item => ({
      orden_id: orden.id,
      producto_id: item.producto_id,
      cantidad: item.cantidad,
      precio_unitario: item.precio_unitario
    }));

    const { error: itemsError } = await supabase
      .from('orden_items')
      .insert(ordenItemsData);

    if (itemsError) {
      throw new Error(`Error al insertar items: ${itemsError.message}`);
    }

    // 6. Si es Mercado Pago, generar Preferencia
    if (metodoPago === 'mercadopago') {
      if (!process.env.MP_ACCESS_TOKEN) {
        throw new Error("Falta configurar MP_ACCESS_TOKEN en las variables de entorno.");
      }

      const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });
      const preference = new Preference(client);

      const mpItems = itemsProcesados.map(item => ({
        id: item.producto_id,
        title: item.nombre,
        quantity: item.cantidad,
        unit_price: item.precio_unitario,
        currency_id: 'ARS',
      }));

      // La URL base para los redireccionamientos y webhooks
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

      const response = await preference.create({
        body: {
          items: mpItems,
          payer: {
            name: formData.nombre,
            surname: formData.apellido,
            email: formData.email,
          },
          back_urls: {
            success: `${siteUrl}/perfil?payment=success`,
            failure: `${siteUrl}/checkout?payment=failure`,
            pending: `${siteUrl}/perfil?payment=pending`,
          },
          auto_return: 'approved',
          // Metadata importantísima para saber qué orden actualizar luego en el Webhook
          external_reference: orden.id,
          statement_descriptor: 'MIKA VELAS',
          shipments: {
            cost: costoEnvio,
            mode: 'not_specified'
          }
        }
      });

      // Guardar el preference ID en la orden
      await supabase
        .from('ordenes')
        .update({ mercadopago_preference_id: response.id })
        .eq('id', orden.id);

      return NextResponse.json({ url: response.init_point });
    }

    // Si es transferencia, solo devolvemos éxito
    return NextResponse.json({ success: true });

  } catch (error: unknown) {
    console.error('Error creating checkout preference:', error);
    return NextResponse.json({ error: (error as any)?.message || 'Error interno del servidor' }, { status: 500 });
  }
}
