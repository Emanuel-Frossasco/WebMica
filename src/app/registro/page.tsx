'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Image from 'next/image';
import Link from 'next/link';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const supabase = createClient();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      setSuccess(true);
      setLoading(false);
    } catch {
      setError('Error inesperado al crear la cuenta.');
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  };

  if (success) {
    return (
      <div className="min-h-screen pt-24 pb-20 flex items-center justify-center px-6 bg-mika-brown-dark">
        <div className="w-full max-w-sm text-center bg-mika-brown/30 border border-mika-success/20 p-8 rounded-xl animate-fade-in-up">
          <div className="w-16 h-16 bg-mika-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-mika-success">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <h2 className="text-xl text-mika-cream tracking-wide mb-3">¡Cuenta creada!</h2>
          <p className="text-sm text-mika-cream/60 font-light mb-6">
            Te enviamos un correo electrónico. Por favor, hacé click en el enlace para confirmar tu cuenta y poder iniciar sesión.
          </p>
          <Link href="/login" className="inline-block w-full py-3 bg-mika-cream text-mika-brown-dark text-[11px] uppercase tracking-[0.25em] font-medium rounded-md hover:bg-mika-cream-light transition-colors">
            Ir a iniciar sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 flex items-center justify-center px-6 bg-mika-brown-dark" id="register-page">
      <div className="w-full max-w-sm animate-fade-in-up">
        {/* Logo */}
        <div className="text-center mb-10">
          <Image
            src="/logo.png"
            alt="MIKA"
            width={80}
            height={80}
            className="h-16 w-auto mx-auto mb-4 opacity-80"
          />
          <h1 className="font-heading text-2xl text-mika-cream tracking-wide">
            Crear Cuenta
          </h1>
          <p className="text-[10px] uppercase tracking-[0.2em] text-mika-cream/40 font-light mt-2">
            Unite a la comunidad
          </p>
        </div>

        {/* Formularios */}
        <div className="bg-mika-brown/30 border border-white/5 rounded-xl p-8 shadow-2xl">
          
          {/* Botón de Google */}
          <button
            onClick={handleGoogleLogin}
            type="button"
            className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white text-gray-800 rounded-md hover:bg-gray-100 transition-colors font-medium text-sm mb-6 shadow-sm"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Registrarse con Google
          </button>

          <div className="relative flex items-center mb-6">
            <div className="flex-grow border-t border-white/10"></div>
            <span className="flex-shrink-0 mx-4 text-mika-cream/30 text-[10px] uppercase tracking-[0.2em]">O registrate con email</span>
            <div className="flex-grow border-t border-white/10"></div>
          </div>

          <form onSubmit={handleRegister} className="space-y-5" id="register-form">
            <div>
              <label htmlFor="reg-email" className="block text-[11px] uppercase tracking-[0.2em] text-mika-cream/40 mb-2 font-light">
                Email
              </label>
              <input
                type="email"
                id="reg-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30 transition-colors"
                placeholder="tu@email.com"
                required
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-[11px] uppercase tracking-[0.2em] text-mika-cream/40 mb-2 font-light">
                Contraseña (Mín. 6 caracteres)
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="reg-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-mika-cream text-sm focus:outline-none focus:border-mika-cream/30 transition-colors pr-10"
                  placeholder="••••••••"
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-mika-cream/40 hover:text-mika-cream transition-colors p-1"
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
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
              disabled={loading || password.length < 6}
              className="w-full py-4 bg-mika-cream text-mika-brown-dark text-[11px] uppercase tracking-[0.25em] font-medium
                         hover:bg-mika-cream-light disabled:opacity-50 disabled:cursor-not-allowed
                         transition-colors duration-300 rounded-md mt-4"
            >
              {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
            </button>
          </form>

          <div className="mt-8 text-center border-t border-white/5 pt-6">
            <p className="text-[11px] text-mika-cream/40 font-light">
              ¿Ya tenés una cuenta?{' '}
              <Link href="/login" className="text-mika-cream hover:underline tracking-wide">
                Iniciá sesión
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
