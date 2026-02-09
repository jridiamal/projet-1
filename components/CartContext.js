import { createContext, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import axios from "axios";

export const CartContext = createContext({});

export function CartContextProvider({ children }) {
  const { data: session } = useSession();
  const ls = typeof window !== "undefined" ? window.localStorage : null;
  
  const [cartProducts, setCartProducts] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false); 

  // 1. Initial Load: Tjib el data awwel marra
  useEffect(() => {
    async function initCart() {
      if (session) {
        // Ken user connecté: njibou mel Database
        try {
          const { data } = await axios.get('/api/cart-sync');
          setCartProducts(data || []);
        } catch (e) {
          console.error("Error loading cart from DB", e);
        }
      } else if (ls) {
        // Ken guest: njibou mel LocalStorage
        const savedCart = ls.getItem("cart_guest");
        setCartProducts(savedCart ? JSON.parse(savedCart) : []);
      }
      setIsLoaded(true);
    }
    initCart();
  }, [session]);

  // 2. Sync: Kol ma el panier yetbadel, n'sajlouh
  useEffect(() => {
    if (!isLoaded) return; // Ma n'sync-ouch el data qbal ma el load ykammel

    if (session) {
      // Sajjel fel Database (PC, Talifoun, etc.)
      axios.put('/api/cart-sync', { cartProducts });
    } else if (ls) {
      // Sajjel fel LocalStorage (Guest)
      ls.setItem("cart_guest", JSON.stringify(cartProducts));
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
    if (ls) ls.removeItem("cart_guest");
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