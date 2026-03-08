'use client';

import React, { useState, useEffect, useContext, useId } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import Header from "@/components/Header";
import Center from "@/components/Center";
import styled, { keyframes } from "styled-components";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { CartContext } from "@/components/CartContext";
import axios from "axios";

const ACCENT_COLOR = "#2563eb";
const TEXT_DARK = "#0f172a";
const TEXT_MUTED = "#64748b";

const ColumnsWrapper = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  margin: 20px 0;
  margin-top: 40px;
  @media(min-width: 768px){
    grid-template-columns: 1.5fr 0.8fr;
    gap: 30px;
    margin-top: 60px; 
    padding: 20px 0 100px;
  }
`;

const Box = styled.div`
  background: #ffffff;
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f5f9;
  @media(min-width: 768px){
    padding: 40px;
  }
`;

const Title = styled.h2`
  font-size: 1.3rem;
  font-weight: 800;
  margin-bottom: 20px;
  color: ${TEXT_DARK};
  display: flex;
  align-items: center;
  gap: 12px;
  @media(min-width: 768px){
    font-size: 1.5rem;
    margin-bottom: 30px;
  }
`;

const StyledTable = styled.table`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  thead { display: none; }
  tr {
    display: flex;
    flex-direction: column;
    padding: 15px 0;
    border-bottom: 1px solid #f1f5f9;
  }
  td { display: block; padding: 5px 0; }
  @media(min-width: 768px) {
    display: table;
    thead { display: table-header-group; }
    tr { display: table-row; padding: 0; }
    td { 
      display: table-cell; 
      padding: 20px 0; 
      border-top: 1px solid #f1f5f9;
    }
    th {
      display: table-cell;
      text-align: left;
      text-transform: uppercase;
      font-weight: 700;
      font-size: 0.75rem;
      color: ${TEXT_MUTED};
      padding: 0 0 15px 0;
    }
  }
`;

const ProductInfoCell = styled.td`
  display: flex !important;
  align-items: center;
  gap: 15px;
  font-weight: 600;
  color: ${TEXT_DARK};
`;

const MobileFlexRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  @media(min-width: 768px) { display: contents; }
`;

const ProductImageBox = styled.div`
  width: 70px;
  height: 70px;
  padding: 8px;
  border: 1px solid #f1f5f9;
  border-radius: 12px;
  background: #fff;
  img { max-width: 100%; max-height: 100%; object-fit: contain; }
`;

const QuantityControls = styled.div`
  display: flex;
  align-items: center;
  background: #f1f5f9;
  padding: 4px;
  border-radius: 10px;
`;

const QuantityButton = styled.button`
  background: #fff;
  border: none;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  cursor: pointer;
  &:hover { background: ${ACCENT_COLOR}; color: white; }
`;

// New floating label input component
const FloatingWrapper = styled.div`
  font-family: 'Segoe UI', sans-serif;
  margin: 1em 0;
  position: relative;
  width: 100%;

  input {
    font-size: 100%;
    padding: 0.8em;
    outline: none;
    border: 2px solid #e2e8f0;
    background-color: transparent;
    border-radius: 12px;
    width: 100%;
    transition: border 0.2s;

    &:focus {
      border-color: ${ACCENT_COLOR};
    }
  }

  label {
    font-size: 100%;
    position: absolute;
    left: 0;
    padding: 0.8em;
    margin-left: 0.5em;
    pointer-events: none;
    transition: all 0.2s ease;
    color: ${TEXT_MUTED};
    background: transparent;
  }

  /* When input is focused OR has content (data-filled="true") */
  &:focus-within label,
  &[data-filled="true"] label {
    transform: translateY(-50%) scale(0.9);
    margin-left: 1.3em;
    padding: 0 0.4em;
    background-color: white;
    color: ${ACCENT_COLOR};
  }
`;

const FloatingInput = ({ label, value, onChange, type = "text", required = false }) => {
  const id = useId();
  const filled = value && value.length > 0;
  return (
    <FloatingWrapper data-filled={filled}>
      <input
        id={id}
        type={type}
        value={value || ''}
        onChange={onChange}
        required={required}
      />
      <label htmlFor={id}>{label}</label>
    </FloatingWrapper>
  );
};

const CheckboxContainer = styled.div`
  margin: 20px 0;
  padding: 15px;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid #f1f5f9;
`;

const CheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 600;
  color: ${TEXT_DARK};
  input { width: 18px; height: 18px; cursor: pointer; }
`;

const TotalSummary = styled.div`
  border-top: 2px dashed #f1f5f9;
  margin-top: 25px;
  padding-top: 20px;
  .grand-total {
    display: flex;
    justify-content: space-between;
    font-size: 1.3rem;
    font-weight: 800;
    span:last-child { color: ${ACCENT_COLOR}; }
  }
`;

const PaymentButton = styled(Button)`
  background-color: ${ACCENT_COLOR};
  color: white;
  width: 100%;
  padding: 16px;
  font-weight: 700;
  border-radius: 14px;
  margin-top: 15px;
  margin-bottom: 20px; /* Ensures button is visible on mobile */
  box-shadow: 0 10px 15px -3px rgba(37, 99, 235, 0.3);
  &:disabled { background-color: #cbd5e1; cursor: not-allowed; }
`;

const fadeInOut = keyframes`
  0% { opacity: 0; transform: translateY(20px); }
  10% { opacity: 1; transform: translateY(0); }
  90% { opacity: 1; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(20px); }
`;

const ToastBox = styled.div`
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 16px;
  background: #fff;
  border-radius: 12px;
  z-index: 9999;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  border-left: 5px solid ${({ type }) => type === "success" ? "#10b981" : "#ef4444"};
  animation: ${fadeInOut} 4s forwards;
`;

export default function CartPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { cartProducts, addProduct, removeProduct, clearCartAll } = useContext(CartContext);

  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [libraryName, setLibraryName] = useState("");
  const [wantsInvoice, setWantsInvoice] = useState(false);
  const [taxId, setTaxId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    if(status === "unauthenticated" && router.isReady) router.replace("/account");
  }, [status, router]);

  useEffect(() => {
    if(session?.user?.email) setEmail(session.user.email);
  }, [session]);

  useEffect(() => {
    if(cartProducts.length > 0){
      const ids = cartProducts.map(p => typeof p === 'string' ? p : p._id);
      axios.post("/api/cart", { ids: [...new Set(ids)] }).then(res => setProducts(res.data));
    } else {
      setProducts([]);
    }
  }, [cartProducts]);

  const groupedItems = Object.values(cartProducts.reduce((acc, cartItem) => {
    const key = `${cartItem._id}-${cartItem.colorId || "default"}`;
    if (!acc[key]) acc[key] = { ...cartItem, quantity: 0 };
    acc[key].quantity += 1;
    return acc;
  }, {}));

  let subtotal = 0;
  for (const cartItem of cartProducts) {
    const id = typeof cartItem === 'string' ? cartItem : cartItem._id;
    subtotal += products.find(p => p._id === id)?.price || 0;
  }
  const finalTotal = wantsInvoice ? subtotal + 1 : subtotal;

  async function goToPayment() {
    if(!name || !phone || !streetAddress || (wantsInvoice && !taxId)) {
      return setToast({message: "Veuillez remplir tous les champs obligatoires.", type: "error"});
    }

    try {
      setIsLoading(true);
      const response = await axios.post("/api/checkout", {
        name, email, phone, streetAddress, libraryName, wantsInvoice, taxId,
        cartProducts: groupedItems,
        paymentMethod: "Paiement à la livraison",
        userId: session?.user?.id || null
      });

      if (response.data?.success) {
        setOrderSuccess(true);
        clearCartAll();
        setToast({message: "Commande confirmée !", type: "success"});
      }
    } catch (err) {
      setToast({message: "Erreur lors de la commande.", type: "error"});
    } finally {
      setIsLoading(false);
      setTimeout(() => setToast(null), 4000);
    }
  }

  if(status === "loading") return <Center><div style={{padding:'100px', textAlign:'center'}}>Chargement...</div></Center>;

  return (
    <>
      <Header />
      <Center>
        <ColumnsWrapper>
          {orderSuccess ? (
            <Box style={{gridColumn: '1 / -1', textAlign: 'center'}}>
               <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 24 24" fill="#10b981"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
               <h3>Commande Confirmée !</h3>
               <Button onClick={() => setOrderSuccess(false)} style={{marginTop: '20px', backgroundColor:"#1e40af"}}>Retourner au shopping</Button>
            </Box>
          ) : (
            <>
              <Box>
                <Title>Votre Panier</Title>
                {!cartProducts.length ? <div style={{textAlign: 'center', padding: '40px'}}>Panier vide</div> : (
                  <>
                    <StyledTable>
                      <thead><tr><th>Produit</th><th>Quantité</th></tr></thead>
                      <tbody>
                        {groupedItems.map((item, idx) => {
                          const product = products.find(p => p._id === item._id);
                          const price = product?.price || 0;
                          return (
                            <tr key={idx}>
                              <ProductInfoCell>
                                <ProductImageBox><img src={product?.images?.[0]} alt="" /></ProductImageBox>
                                <div>{product?.title}</div>
                              </ProductInfoCell>
                              <td>
                                <MobileFlexRow>
                                  <QuantityControls>
                                    <QuantityButton onClick={() => removeProduct(item)}>-</QuantityButton>
                                    <span style={{padding: '0 10px'}}>{item.quantity}</span>
                                    <QuantityButton onClick={() => addProduct(item)}>+</QuantityButton>
                                  </QuantityControls>
                                  <div style={{fontWeight: 700}}>{(price * item.quantity).toLocaleString()} TND</div>
                                </MobileFlexRow>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </StyledTable>
                    <TotalSummary>
                      <div className="grand-total"><span>Total</span><span>{finalTotal.toLocaleString()} TND</span></div>
                    </TotalSummary>
                  </>
                )}
              </Box>
              {cartProducts.length > 0 && (
                <Box>
                  <Title>Informations</Title>
                  {/* Replaced StyledInput with FloatingInput */}
                  <FloatingInput
                    label="Nom de la librairie"
                    value={libraryName}
                    onChange={e => setLibraryName(e.target.value)}
                  />
                  <FloatingInput
                    label="Nom complet *"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                  />
                  <FloatingInput
                    label="Email *"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                  <FloatingInput
                    label="Téléphone *"
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    required
                  />
                  <FloatingInput
                    label="Adresse *"
                    value={streetAddress}
                    onChange={e => setStreetAddress(e.target.value)}
                    required
                  />
                  
                  <CheckboxContainer>
                    <CheckboxLabel>
                      <input
                        type="checkbox"
                        checked={!wantsInvoice}
                        onChange={() => setWantsInvoice(false)}
                      />
                      Bon de livraison
                    </CheckboxLabel>
                    <CheckboxLabel>
                      <input
                        type="checkbox"
                        checked={wantsInvoice}
                        onChange={e => setWantsInvoice(e.target.checked)}
                      />
                      Facture (+ 1.000 DT)
                    </CheckboxLabel>
                    {wantsInvoice && (
                      <div style={{marginTop: '10px'}}>
                        <p style={{fontSize: '0.75rem', color: ACCENT_COLOR, marginBottom: '5px'}}>
                          Un timbre fiscal de 1DT sera ajouté.
                        </p>
                        <FloatingInput
                          label="Matricule Fiscale *"
                          value={taxId}
                          onChange={e => setTaxId(e.target.value)}
                          required={wantsInvoice}
                        />
                      </div>
                    )}
                  </CheckboxContainer>

                  <PaymentButton
                    disabled={isLoading || !name || !phone || !streetAddress || (wantsInvoice && !taxId)}
                    onClick={goToPayment}
                  >
                    {isLoading ? "En cours..." : "Confirmer"}
                  </PaymentButton>
                </Box>
              )}
            </>
          )}
        </ColumnsWrapper>
      </Center>
      {toast && <ToastBox type={toast.type}>{toast.message}</ToastBox>}
    </>
  );
}