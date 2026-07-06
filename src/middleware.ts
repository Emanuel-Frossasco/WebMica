import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const { data: { session } } = await supabase.auth.getSession();

  const isAuthRoute = request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/registro');
  
  // Si no hay sesión y trata de acceder a rutas protegidas
  if (!session && !isAuthRoute) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Si ya hay sesión y trata de acceder a login/registro, mandarlo a su panel
  if (session && isAuthRoute) {
    return NextResponse.redirect(new URL('/perfil', request.url));
  }

  // Si intenta acceder a /admin, verificamos el rol
  if (session && request.nextUrl.pathname.startsWith('/admin')) {
    const { data: roleData } = await supabase
      .from('usuarios_roles')
      .select('rol')
      .eq('user_id', session.user.id)
      .single();

    if (!roleData || roleData.rol !== 'admin') {
      return NextResponse.redirect(new URL('/perfil', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/checkout', '/perfil', '/login', '/registro'],
};
