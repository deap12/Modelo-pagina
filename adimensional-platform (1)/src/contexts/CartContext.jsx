import { createContext, useContext, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);

  function addItem(item) { setItems((prev) => [...prev, item]); setOpen(true); }
  function removeItem(index) { setItems((prev) => prev.filter((_, i) => i !== index)); }
  const total = items.reduce((sum, i) => sum + (i.price || 0), 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, total, open, setOpen }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
