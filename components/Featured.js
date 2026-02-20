import Center from "@/components/Center";
import styled from "styled-components";
import ButtonLink from "@/components/ButtonLink";
import { useContext } from "react";
import { CartContext } from "@/components/CartContext";

const Bg = styled.div`
  width: 100%;
  min-height: 40vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  box-sizing: border-box;
  margin-top: 60px;
  /* Gradient أكثر نعومة واحترافية */
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);

  @media screen and (min-width: 768px) {
    min-height: 60vh;
    padding: 100px 0;
  }
`;

const ColumnsWrapper = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px;
  align-items: center;

  @media screen and (min-width: 768px) {
    grid-template-columns: 1.2fr 0.8fr;
  }
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;

  @media screen and (min-width: 768px) {
    align-items: flex-start;
    text-align: left;
  }
`;

// هوني الخدمة متاع إخفاء التصويرة
const ImageColumn = styled(Column)`
  display: none; /* مخفية في الموبايل */

  img {
    width: 100%;
    max-width: 450px;
    height: auto;
    /* تحسين الظل */
    filter: drop-shadow(0 20px 30px rgba(0, 0, 0, 0.1));
    transition: transform 0.5s ease;
    
    &:hover {
      transform: translateY(-10px);
    }
  }

  @media screen and (min-width: 768px) {
    display: flex; /* تظهر كان في الـ PC */
  }
`;

const Title = styled.h1`
  font-size: 2.5rem;
  font-weight: 900;
  letter-spacing: -1px;
  color: #0f172a;
  margin: 0;

  span {
    display: block;
    margin-top: 5px;
    font-size: 1.5rem;
    color: #3b82f6; /* لون أزرق جذاب للبراند */
    font-weight: 600;
  }

  @media screen and (min-width: 768px) {
    font-size: 4rem;
    span { font-size: 2.2rem; }
  }
`;

const Desc = styled.p`
  color: #475569;
  font-size: 1.1rem;
  line-height: 1.7;
  margin-top: 20px;
  max-width: 500px;

  @media screen and (min-width: 768px) {
    font-size: 1.25rem;
  }
`;

const ButtonsWrapper = styled.div`
  display: flex;
  gap: 15px;
  margin-top: 35px;
`;

const PrimaryButtonLink = styled(ButtonLink)`
  background-color: #3b82f6;
  color: white;
  padding: 16px 32px;
  font-weight: 700;
  border-radius: 50px; /* شكل rounded عصري */
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 10px 15px -3px rgba(59, 130, 246, 0.3);

  &:hover {
    background-color: #2563eb;
    box-shadow: 0 20px 25px -5px rgba(59, 130, 246, 0.4);
    transform: scale(1.05);
  }

  span {
    font-size: 1.4rem;
  }
`;

export default function Featured({ product }) {
  const { addProduct } = useContext(CartContext);

  return (
    <Bg>
      <Center>
        <ColumnsWrapper>
          <Column>
            <Title>
              Société <br /> <span>Frères Ben Marzouk</span>
            </Title>
            <Desc>
              L'excellence au service de votre savoir. Découvrez notre large sélection de fournitures scolaires, livres, et accessoires de bureau soigneusement sélectionnés.
            </Desc>
            <ButtonsWrapper>
              <PrimaryButtonLink href={"/products"}>
                Voir les produits <span>&rarr;</span>
              </PrimaryButtonLink>
            </ButtonsWrapper>
          </Column>

          {/* استعملنا ImageColumn الجديد */}
          <ImageColumn>
            <img src="/45.png" alt="Librairie Frères Ben Marzouk" />
          </ImageColumn>
        </ColumnsWrapper>
      </Center>
    </Bg>
  );
}