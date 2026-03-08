'use client';

import React, { useState, useEffect, useContext } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import Header from "@/components/Header";
import Center from "@/components/Center";
import styled, { keyframes } from "styled-components";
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
  margin: 40px 0;
  @media(min-width: 768px){ grid-template-columns: 1.5fr 0.8fr; gap: 30px; }
`;

const Box = styled.div`
  background: #ffffff;
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f5f9;
`;

const InputGroup = styled.div`
  margin: 1.5em 0;
  position: relative;
  width: 100%;
  input {
    font-size: 1rem;
    padding: 1.2rem 1rem;
    outline: none;
    border: 2px solid #e2e8f0;
    background-color: transparent;
    border-radius: 12px;
    width: 100%;
    transition: all 0.3s ease;
  }
  label {
    position: absolute;
    left: 10px;
    top: 1.2rem;
    padding: 0 0.5rem;
    pointer-events: none;
    transition: all 0.3s ease;
    color: #64748b;
    background: #fff;
  }
  input:focus ~ label, input:not(:placeholder-shown) ~ label {
    transform: translateY(-2.2rem) scale(0.85);
    left: 5px;
    color: ${ACCENT_COLOR};
    font-weight: 600;
  }
  input:focus { border-color: ${ACCENT_COLOR}; }
`;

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

const PaymentButton = styled(Button)`
  background-color: ${ACCENT_COLOR};
  color: white;
  width: 100%;
  padding: 16px;
  font-weight: 700;
  border-radius: 14px;
  margin-top: 15px;
  &:disabled { background-color: #cbd5e1; cursor: not-allowed; }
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
    setIsLoading(true);
    await axios.post("/api/checkout", {
      name, email, phone, streetAddress, libraryName, wantsInvoice, taxId,
      cartProducts: groupedItems,
      paymentMethod: "Paiement à la livraison",
      userId: session?.user?.id || null
    });
    setIsLoading(false);
    clearCartAll();
    router.push("/cart?success=1");
  }

  if(status === "loading") return <Center>Chargement...</Center>;

  return (
    <>
      <Header />
      <Center>
        <ColumnsWrapper>
          <Box>
            <h2>Votre Panier</h2>
          </Box>
          <Box>
            <h3>Informations</h3>
            <InputGroup>
              <input placeholder=" " value={libraryName} onChange={e => setLibraryName(e.target.value)} />
              <label>Nom de la librairie</label>
            </InputGroup>
            <InputGroup>
              <input placeholder=" " value={name} onChange={e => setName(e.target.value)} />
              <label>Nom complet *</label>
            </InputGroup>
            <InputGroup>
              <input placeholder=" " value={email} onChange={e => setEmail(e.target.value)} />
              <label>Email *</label>
            </InputGroup>
            <InputGroup>
              <input placeholder=" " value={phone} onChange={e => setPhone(e.target.value)} />
              <label>Téléphone *</label>
            </InputGroup>
            <InputGroup>
              <input placeholder=" " value={streetAddress} onChange={e => setStreetAddress(e.target.value)} />
              <label>Adresse *</label>
            </InputGroup>
            
            <CheckboxContainer>
              <CheckboxLabel>
                <input type="checkbox" checked={!wantsInvoice} onChange={() => setWantsInvoice(false)}/> 
                Bon de livraison
              </CheckboxLabel>
              <CheckboxLabel>
                <input type="checkbox" checked={wantsInvoice} onChange={e => setWantsInvoice(e.target.checked)} />
                Facture (+ 1.000 DT)
              </CheckboxLabel>
              {wantsInvoice && (
                <InputGroup>
                  <input placeholder=" " value={taxId} onChange={e => setTaxId(e.target.value)} />
                  <label>Matricule Fiscale *</label>
                </InputGroup>
              )}
            </CheckboxContainer>

            <PaymentButton 
              disabled={isLoading || !name || !phone || (wantsInvoice && !taxId)} 
              onClick={goToPayment}>
              {isLoading ? "En cours..." : "Confirmer"}
            </PaymentButton>
          </Box>
        </ColumnsWrapper>
      </Center>
    </>
  );
}