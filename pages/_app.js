import { SessionProvider } from "next-auth/react";
import { createGlobalStyle } from "styled-components";
import { CartContextProvider } from "@/components/CartContext";
import { AnimationContextProvider } from "@/components/AnimationContext"; 
import FlyAnimation from "@/components/FlyAnimation"; 

const GlobalStyles = createGlobalStyle`
  *, *::before, *::after {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html, body {
    width: 100%;
    min-height: 100vh;
    overflow-x: hidden; 
    font-size: 16px;
    font-family: 'Inter', sans-serif;
  }

  body {
    display: flex;
    flex-direction: column;
  }

  #__next {
    display: flex;
    flex-direction: column;
    flex: 1;
  }

  main {
    flex: 1;
    width: 100%;
  }

  input, button, select {
    font-family: inherit;
  }
`;

export default function App({ Component, pageProps }) {
  return (
    <SessionProvider session={pageProps.session}>
      <GlobalStyles />
      <CartContextProvider>
        <AnimationContextProvider> 
          <main>
            <Component {...pageProps} />
          </main>
          <FlyAnimation /> 
        </AnimationContextProvider>
      </CartContextProvider>
    </SessionProvider>
  );
}