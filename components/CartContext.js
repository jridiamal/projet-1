import { createContext, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import axios from "axios";

export const CartContext = createContext({});

export function CartContextProvider({ children }) {
  const { data: session } = useSession();
  const ls = typeof window !== "undefined" ? window.localStorage : null;
  const [cartProducts, setCartProducts] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false); 

  const cartKey = session?.user?.email ? `cart_${session.user.email}` : "cart_guest";

  // 1. Initial Load: Njibou el data mel DB ken famma session, wala mel LocalStorage
  useEffect(() => {
    if (session) {
      axios.get('/api/cart-sync').then(res => {
        setCartProducts(res.data);
        setIsLoaded(true);
      }).catch(() => setIsLoaded(true));
    } else if (ls) {
      const savedCart = ls.getItem(cartKey);
      setCartProducts(savedCart ? JSON.parse(savedCart) : []);
      setIsLoaded(true);
    }
  }, [session, cartKey]);

  // 2. Sync: Kol ma tetbadal cartProducts, n'obathouha lel DB (ken connecté)
  useEffect(() => {
    if (!isLoaded) return; 

    if (ls) {
      ls.setItem(cartKey, JSON.stringify(cartProducts));
    }

    if (session) {
      axios.put('/api/cart-sync', { cartProducts });
    }
  }, [cartProducts, session, isLoaded]);

  function addProduct(item) {
    if (item.outOfStock) return; 
    setCartProducts(prev => [...prev, item]);
  }

  function removeProduct(item) {
    setCartProducts(prev => {
      const pos = prev.findIndex(
        p => p._id === item._id && p.colorId === item.colorId
      );
      if (pos !== -1) {
        const newCart = [...prev];
        newCart.splice(pos, 1);
        return newCart;
      }
      return prev;
    });
  }

  function clearCartAll() {
    setCartProducts([]);
    if (ls) ls.removeItem(cartKey);
    if (session) axios.put('/api/cart-sync', { cartProducts: [] });
  }

  function getCartTotal() {
    return cartProducts.reduce((total, item) => total + (item.price || 0), 0);
  }

  function getCartCount() {
    return cartProducts.length;
  }

  return (
    <CartContext.Provider
      value={{
        cartProducts,
        addProduct,
        removeProduct,
        clearCartAll,    
        getCartTotal,
        getCartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}