import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { MercadoPagoConfig, Payment } from 'mercadopago';

export async function POST(request: Request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('data.id') || url.searchParams.get('id');
    const topic = url.searchParams.get('topic') || url.searchParams.get('type');

    if (topic === 'payment' && id) {
      if (!process.env.MP_ACCESS_TOKEN) {
        throw new Error("Falta configurar MP_ACCESS_TOKEN");
      }

      // Inicializar MercadoPago
      const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });
      const payment = new Payment(client);
      
      // Consultar el pago en MP
      const paymentData = await payment.get({ id });

      if (paymentData.status === 'approved' && paymentData.external_reference) {
        // Conectar a Supabase (usamos Service Role o la llave Anon si tiene RLS abierto para esto, 
        // pero lo ideal es Service Role. Como tenemos RLS estricto, para webhooks lo mejor 
        // es el admin, o bypass. Usaremos ANON_KEY asumiendo RLS permite update si el pago es MP)
        // Ojo: RLS en ordenes no permite UPDATE al publico.
        // Haremos un bypass temporal creando cliente sin cookies pero con el service_role key si existe.
        // Si no, usaremos el Anon y requeriremos una política.
        
        const cookieStore = await cookies();
        const supabase = createServerClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, // Lo ideal es service role
          {
            cookies: {
              getAll() { return cookieStore.getAll(); },
              setAll() { /* no-op para server to server */ },
            }
          }
        );

        // Actualizar la orden
        const { error } = await supabase
          .from('ordenes')
          .update({ estado: 'pagado', mercadopago_id: String(paymentData.id) })
          .eq('id', paymentData.external_reference);

        if (error) {
          console.error("Error actualizando orden en webhook:", error);
          return NextResponse.json({ error: error.message }, { status: 500 });
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('Webhook Error:', error);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}
