'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

export default function ShopFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCat = searchParams.get('cat') || 'todas';
  const currentSort = searchParams.get('sort') || 'nuevo';
  const currentQ = searchParams.get('q') || '';

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }
      return params.toString();
    },
    [searchParams]
  );

  const handleCatChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    router.push('/shop?' + createQueryString('cat', e.target.value));
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    router.push('/shop?' + createQueryString('sort', e.target.value));
  };

  const clearSearch = () => {
    router.push('/shop?' + createQueryString('q', ''));
  };

  return (
    <div className="flex flex-col sm:flex-row justify-between items-center bg-white/5 border border-white/10 p-4 rounded-lg mb-8 gap-4">
      
      {/* Resultados de búsqueda */}
      <div className="flex-1">
        {currentQ && (
          <div className="flex items-center gap-3">
            <span className="text-mika-cream/60 text-xs">Resultados para:</span>
            <span className="text-mika-cream font-medium">&quot;{currentQ}&quot;</span>
            <button onClick={clearSearch} className="text-mika-error/70 hover:text-mika-error text-xs uppercase tracking-wider">
              (Limpiar)
            </button>
          </div>
        )}
      </div>

      {/* Filtros */}
      <div className="flex gap-4 w-full sm:w-auto">
        <select 
          value={currentCat} 
          onChange={handleCatChange}
          className="bg-transparent border border-white/20 text-mika-cream text-xs uppercase tracking-wider px-3 py-2 rounded focus:outline-none focus:border-mika-cream/50 cursor-pointer w-full sm:w-auto"
        >
          <option value="todas" className="bg-mika-brown-dark">Todas las Categorías</option>
          <option value="Velas" className="bg-mika-brown-dark">Velas</option>
          <option value="Accesorios" className="bg-mika-brown-dark">Accesorios</option>
          <option value="Kits" className="bg-mika-brown-dark">Kits</option>
        </select>

        <select 
          value={currentSort} 
          onChange={handleSortChange}
          className="bg-transparent border border-white/20 text-mika-cream text-xs uppercase tracking-wider px-3 py-2 rounded focus:outline-none focus:border-mika-cream/50 cursor-pointer w-full sm:w-auto"
        >
          <option value="nuevo" className="bg-mika-brown-dark">Lo más nuevo</option>
          <option value="mas_vendido" className="bg-mika-brown-dark">Más vendido</option>
          <option value="precio_asc" className="bg-mika-brown-dark">Precio: Menor a Mayor</option>
          <option value="precio_desc" className="bg-mika-brown-dark">Precio: Mayor a Menor</option>
        </select>
      </div>
    </div>
  );
}
