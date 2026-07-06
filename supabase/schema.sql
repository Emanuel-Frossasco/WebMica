-- =============================================================
-- MIKA — Artes en Velas y Yeso
-- Schema SQL para Supabase (PostgreSQL)
-- =============================================================

-- Tabla de productos
CREATE TABLE IF NOT EXISTS productos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  nombre TEXT NOT NULL,
  descripcion TEXT,
  precio NUMERIC(10,2) NOT NULL,
  imagen_url TEXT,
  stock INT DEFAULT 0 NOT NULL,
  categoria TEXT DEFAULT 'General'
);

-- Habilitar Row Level Security
ALTER TABLE productos ENABLE ROW LEVEL SECURITY;

-- Política: lectura pública (cualquiera puede ver los productos)
CREATE POLICY "Productos visibles para todos"
  ON productos FOR SELECT
  USING (true);

-- Política: solo usuarios autenticados pueden insertar
CREATE POLICY "Solo admins pueden insertar"
  ON productos FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Política: solo usuarios autenticados pueden actualizar
CREATE POLICY "Solo admins pueden actualizar"
  ON productos FOR UPDATE
  TO authenticated
  USING (true);

-- Política: solo usuarios autenticados pueden eliminar
CREATE POLICY "Solo admins pueden eliminar"
  ON productos FOR DELETE
  TO authenticated
  USING (true);

-- =============================================================
-- NOTA: Crear manualmente en Supabase Dashboard:
-- 1. Storage > New Bucket > "productos" (público)
-- 2. En el bucket, agregar política de lectura pública
-- 3. Agregar política de INSERT para que el Admin pueda subir
-- =============================================================

-- =============================================================
-- MÓDULO E-COMMERCE (Clientes, Órdenes y Mercado Pago)
-- =============================================================

-- 1. Tabla de Roles (Diferencia Admins de Clientes)
CREATE TABLE IF NOT EXISTS usuarios_roles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  rol TEXT NOT NULL DEFAULT 'cliente' CHECK (rol IN ('admin', 'cliente')),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Habilitar RLS
ALTER TABLE usuarios_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Cualquiera puede ver su propio rol" ON usuarios_roles FOR SELECT USING (auth.uid() = user_id);
-- (Nota: Para hacer a alguien admin, tendrás que editar manualmente esta tabla en Supabase y cambiarle el rol a 'admin')

-- 2. Tabla de Órdenes
CREATE TABLE IF NOT EXISTS ordenes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  total NUMERIC(10,2) NOT NULL,
  estado TEXT DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'pagado', 'enviado', 'cancelado')),
  metodo_pago TEXT NOT NULL,
  datos_envio JSONB NOT NULL,
  costo_envio NUMERIC(10,2) DEFAULT 0,
  proveedor_envio TEXT,
  numero_seguimiento TEXT,
  mercadopago_id TEXT, -- Para guardar el ID de pago de MP
  mercadopago_preference_id TEXT
);

-- Habilitar RLS
ALTER TABLE ordenes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Clientes ven sus ordenes" ON ordenes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins ven todas las ordenes" ON ordenes FOR ALL USING (
  EXISTS (SELECT 1 FROM usuarios_roles WHERE user_id = auth.uid() AND rol = 'admin')
);
-- Para insertar, lo hará nuestra API secreta de backend (Service Role) o permitimos a los clientes:
CREATE POLICY "Clientes pueden crear ordenes" ON ordenes FOR INSERT WITH CHECK (auth.uid() = user_id);


-- 3. Tabla de Productos dentro de la Orden (Items)
CREATE TABLE IF NOT EXISTS orden_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  orden_id UUID REFERENCES ordenes(id) ON DELETE CASCADE NOT NULL,
  producto_id UUID REFERENCES productos(id) ON DELETE SET NULL,
  cantidad INT NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(10,2) NOT NULL
);

-- Habilitar RLS
ALTER TABLE orden_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Clientes ven items de sus ordenes" ON orden_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM ordenes WHERE id = orden_id AND user_id = auth.uid())
);
CREATE POLICY "Clientes pueden insertar items en sus ordenes" ON orden_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM ordenes WHERE id = orden_id AND user_id = auth.uid())
);
CREATE POLICY "Admins ven todos los items" ON orden_items FOR ALL USING (
  EXISTS (SELECT 1 FROM usuarios_roles WHERE user_id = auth.uid() AND rol = 'admin')
);

-- Triggers automáticos para crear el perfil 'cliente' al registrarse un usuario
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.usuarios_roles (user_id, rol)
  values (new.id, 'cliente');
  return new;
end;
$$;

-- Vincular el trigger a auth.users
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
