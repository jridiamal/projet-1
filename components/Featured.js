import Center from "@/components/Center";
import styled from "styled-components";
import ButtonLink from "@/components/ButtonLink";
import { useContext } from "react";
import { CartContext } from "@/components/CartContext";

// Arrière-plan avec un dégradé doux et une texture subtile
const Bg = styled.div`
  width: 100%;
  min-height: 30vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  box-sizing: border-box;
  margin-top: 60px;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  position: relative;
  overflow: hidden;

  /* Élément décoratif (cercle flou) pour moderniser */
  &::before {
    content: "";
    position: absolute;
    width: 300px;
    height: 300px;
    background: rgba(37, 99, 235, 0.1);
    border-radius: 50%;
    top: -100px;
    right: -100px;
    filter: blur(80px);
    z-index: 0;
  }

  &::after {
    content: "";
    position: absolute;
    width: 250px;
    height: 250px;
    background: rgba(168, 85, 247, 0.1);
    border-radius: 50%;
    bottom: -80px;
    left: -80px;
    filter: blur(70px);
    z-index: 0;
  }

  @media screen and (min-width: 768px) {
    min-height: 40vh;
    padding: 100px 40px;
  }
`;

const ColumnsWrapper = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px;
  position: relative;
  z-index: 1; /* pour passer au-dessus des pseudo-éléments */

  & div:nth-child(2) {
    grid-row: 1; /* Image en premier sur mobile */
  }

  @media screen and (min-width: 768px) {
    grid-template-columns: 1.2fr 0.8fr;
    gap: 60px;
    & div:nth-child(2) {
      grid-row: auto;
    }
  }
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;

  img {
    width: 100%;
    max-width: 320px;
    height: auto;
    border-radius: 24px;
    object-fit: contain;
    filter: drop-shadow(0 20px 30px rgba(0, 0, 0, 0.15));
    transition: transform 0.4s ease, filter 0.4s ease;

    &:hover {
      transform: scale(1.02);
      filter: drop-shadow(0 25px 35px rgba(37, 99, 235, 0.25));
    }
  }

  @media screen and (min-width: 768px) {
    align-items: flex-start;
    text-align: left;

    img {
      max-width: 500px;
    }
  }
`;

const Title = styled.h1`
  font-size: 2.4rem;
  font-weight: 800;
  line-height: 1.2;
  color: #0f172a;
  margin: 0;
  letter-spacing: -0.02em;

  span {
    display: block;
    margin-top: 8px;
    font-size: 1.6rem;
    color: #2563eb;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  @media screen and (min-width: 768px) {
    font-size: 4rem;
    span {
      font-size: 2rem;
    }
  }
`;

const Desc = styled.p`
  color: #334155;
  font-size: 1.1rem;
  line-height: 1.7;
  margin-top: 20px;
  max-width: 500px;
  font-weight: 400;

  @media screen and (min-width: 768px) {
    font-size: 1.25rem;
    margin-top: 30px;
  }
`;

const ButtonsWrapper = styled.div`
  display: flex;
  justify-content: center;
  width: 100%;
  margin-top: 30px;

  @media screen and (min-width: 768px) {
    justify-content: flex-start;
    margin-top: 40px;
  }
`;

// Bouton principal avec design moderne et micro-interactions
const PrimaryButtonLink = styled(ButtonLink)`
  background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
  color: white;
  padding: 16px 36px;
  font-weight: 600;
  font-size: 1.1rem;
  border-radius: 50px;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  box-shadow: 0 10px 25px -5px rgba(37, 99, 235, 0.4);
  white-space: nowrap;
  border: none;
  cursor: pointer;
  position: relative;
  overflow: hidden;

  /* Effet de brillance au survol */
  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.2),
      transparent
    );
    transition: left 0.7s;
  }

  span {
    transition: transform 0.3s ease;
    font-size: 1.3rem;
    line-height: 1;
  }

  &:hover {
    background: linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%);
    transform: translateY(-3px);
    box-shadow: 0 20px 30px -8px rgba(37, 99, 235, 0.5);

    &::before {
      left: 100%;
    }

    span {
      transform: translateX(6px);
    }
  }

  &:active {
    transform: scale(0.97);
    box-shadow: 0 5px 15px -3px rgba(37, 99, 235, 0.6);
  }
`;

export default function Featured({ product }) {
  const { addProduct } = useContext(CartContext);

  return (
    <Bg>
      <Center>
        <ColumnsWrapper>
          {/* Colonne de texte */}
          <Column>
            <Title>
              Société <br /> <span>Frères Ben Marzouk</span>
            </Title>
            <Desc>
              L&apos;excellence au service de votre savoir. Découvrez notre
              large sélection de fournitures scolaires, livres, et accessoires
              de bureau soigneusement sélectionnés.
            </Desc>
            <ButtonsWrapper>
              <PrimaryButtonLink href={"/products"}>
                Voir les produits <span>&rarr;</span>
              </PrimaryButtonLink>
            </ButtonsWrapper>
          </Column>

          {/* Colonne image */}
          <Column>
            <img
              src="/45.png"
              alt="Librairie Frères Ben Marzouk - Fournitures scolaires et livres"
            />
          </Column>
        </ColumnsWrapper>
      </Center>
    </Bg>
  );
}