'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Image from 'next/image';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const supabase = createClient();

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        // Mostramos el mensaje de error real de Supabase (ej: Email not confirmed)
        setError(authError.message === 'Email not confirmed' 
          ? 'Falta confirmar tu email. Revisá tu bandeja de entrada.' 
          : 'Credenciales incorrectas o error en el servidor.');
        console.error("Auth error:", authError);
        setLoading(false);
        return;
      }

      router.push('/admin');
    } catch {
      setError('Error al iniciar sesión.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6" id="admin-login-page">
      <div className="w-full max-w-sm animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-10">
          <Image
            src="/logo.png"
            alt="MIKA"
            width={80}
            height={80}
            className="h-16 w-auto mx-auto mb-4 opacity-60"
          />
          <p className="text-[10px] uppercase tracking-[0.3em] text-mika-cream/30 font-light">
            Panel de Administración
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-5" id="admin-login-form">
          <div>
            <label htmlFor="login-email" className="block text-[11px] uppercase tracking-[0.2em] text-mika-cream/40 mb-2 font-light">
              Email
            </label>
            <input
              type="email"
              id="login-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="admin-input"
              placeholder="admin@mika.com"
              required
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-[11px] uppercase tracking-[0.2em] text-mika-cream/40 mb-2 font-light">
              Contraseña
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="login-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="admin-input pr-10"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-mika-cream/40 hover:text-mika-cream transition-colors p-1"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-mika-error text-sm font-light text-center animate-fade-in">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-mika-cream text-mika-brown-dark text-[11px] uppercase tracking-[0.25em] font-light
                       hover:bg-mika-cream-light disabled:opacity-50 disabled:cursor-not-allowed
                       transition-colors duration-300 rounded-md"
            id="admin-login-submit"
          >
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
      </div>
    </div>
  );
}
