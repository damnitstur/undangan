import styled, { keyframes } from "styled-components";
import type { WeddingConfig } from "./config";

const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(40px); }
  to { opacity: 1; transform: translateY(0); }
`;

const Section = styled.section`
  padding: 80px 20px;
  background: #faf8f5;
  color: #2c362b;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const QuoteContainer = styled.div`
  max-width: 650px;
  text-align: center;
  margin-bottom: 60px;
  padding: 0 10px;
  animation: ${fadeInUp} 1s ease-out;
`;

const QuoteText = styled.p`
  font-family: 'Montserrat', sans-serif;
  font-size: 15px;
  line-height: 1.8;
  color: #5f6f52;
  font-style: italic;
`;

const QuoteAuthor = styled.p`
  font-family: 'Playfair Display', serif;
  font-size: 16px;
  font-weight: 600;
  margin-top: 15px;
  color: #b99470;
`;

const CoupleGrid = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 40px;
  width: 100%;
  max-width: 900px;
  margin-top: 20px;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 60px;
  }
`;

const MempelaiCard = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 20px;
`;

const AvatarFrame = styled.div`
  position: relative;
  width: 180px;
  height: 180px;
  margin-bottom: 25px;
  display: flex;
  justify-content: center;
  align-items: center;
`;

const GoldBorder = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: 2px solid #b99470;
  border-radius: 50% 50% 0 50%;
  transform: rotate(45deg);
  transition: transform 0.8s ease;

  ${MempelaiCard}:hover & {
    transform: rotate(225deg);
  }
`;

const AvatarContent = styled.div`
  width: 150px;
  height: 150px;
  background: linear-gradient(135deg, #5f6f52, #a9b388);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #fff;
  font-family: 'Alex Brush', cursive;
  font-size: 72px;
  z-index: 2;
  box-shadow: 0 10px 25px rgba(95, 111, 82, 0.2);
`;

const Name = styled.h3`
  font-family: 'Playfair Display', serif;
  font-size: 28px;
  font-weight: 600;
  color: #2c362b;
  margin: 10px 0 5px;
`;

const Username = styled.p`
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #b99470;
  margin-bottom: 15px;
`;

const Parents = styled.p`
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  line-height: 1.6;
  color: #6b6375;
  max-width: 250px;

  strong {
    color: #2c362b;
    font-weight: 500;
  }
`;

const Ampersand = styled.div`
  font-family: 'Alex Brush', cursive;
  font-size: 80px;
  color: #b99470;
  user-select: none;

  @media (max-width: 768px) {
    font-size: 60px;
    margin: -20px 0;
  }
`;

const InstagramButton = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 15px;
  padding: 8px 16px;
  border: 1px solid #b99470;
  border-radius: 20px;
  font-family: 'Montserrat', sans-serif;
  font-size: 12px;
  font-weight: 600;
  color: #b99470;
  text-decoration: none;
  transition: all 0.3s ease;

  &:hover {
    background: #b99470;
    color: #fff;
    transform: translateY(-2px);
  }
`;

interface MempelaiProps {
  config: WeddingConfig;
}

export default function Mempelai({ config }: MempelaiProps) {
  const groomInit = config.groom.name ? config.groom.name.charAt(0) : "R";
  const brideInit = config.bride.name ? config.bride.name.charAt(0) : "J";

  return (
    <Section id="mempelai">
      <QuoteContainer>
        <QuoteText>"{config.quoteText}"</QuoteText>
        <QuoteAuthor>{config.quoteAuthor}</QuoteAuthor>
      </QuoteContainer>

      <CoupleGrid>
        <MempelaiCard>
          <AvatarFrame>
            <GoldBorder />
            <AvatarContent>{groomInit}</AvatarContent>
          </AvatarFrame>
          <Name>{config.groom.name}</Name>
          <Username>{config.groom.instagram}</Username>
          <Parents>{config.groom.parents}</Parents>
          <InstagramButton href={`https://instagram.com/${config.groom.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01"/>
            </svg>
            Instagram
          </InstagramButton>
        </MempelaiCard>

        <Ampersand>&</Ampersand>

        <MempelaiCard>
          <AvatarFrame>
            <GoldBorder />
            <AvatarContent>{brideInit}</AvatarContent>
          </AvatarFrame>
          <Name>{config.bride.name}</Name>
          <Username>{config.bride.instagram}</Username>
          <Parents>{config.bride.parents}</Parents>
          <InstagramButton href={`https://instagram.com/${config.bride.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01"/>
            </svg>
            Instagram
          </InstagramButton>
        </MempelaiCard>
      </CoupleGrid>
    </Section>
  );
}
