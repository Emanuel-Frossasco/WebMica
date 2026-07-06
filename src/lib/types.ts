export interface Producto {
  id: string;
  created_at: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  imagen_url: string | null;
  stock: number;
  categoria: string;
}

export interface CartItem {
  producto: Producto;
  cantidad: number;
}

export interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  addToCart: (producto: Producto) => void;
  removeFromCart: (productoId: string) => void;
  updateQuantity: (productoId: string, cantidad: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  closeCart: () => void;
  totalItems: number;
  totalPrice: number;
}
