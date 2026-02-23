import { createContext, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import axios from "axios";

export const CartContext = createContext({});

export function CartContextProvider({ children }) {
  const { data: session, status } = useSession();
  const ls = typeof window !== "undefined" ? window.localStorage : null;
  
  const [cartProducts, setCartProducts] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false); 

  useEffect(() => {
    async function initCart() {
      const localData = ls ? ls.getItem("cart_storage") : null;
      const initialCart = localData ? JSON.parse(localData) : [];
      
      if (session) {
        try {
          const { data } = await axios.get('/api/cart-sync');
          if (data && data.length > 0) {
            setCartProducts(data);
          } else {
            setCartProducts(initialCart);
          }
        } catch (e) {
          setCartProducts(initialCart);
        }
      } else {
        setCartProducts(initialCart);
      }
      setIsLoaded(true);
    }
    
    if (status !== "loading") {
      initCart();
    }
  }, [session, status]);

  useEffect(() => {
    if (!isLoaded) return; 

    if (ls) {
      ls.setItem("cart_storage", JSON.stringify(cartProducts));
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
    if (ls) ls.removeItem("cart_storage");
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