import { useEffect, useState } from "react";
import styled, { keyframes } from "styled-components";
import type { WeddingConfig } from "./config";

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(185, 148, 112, 0.4); }
  70% { transform: scale(1.05); box-shadow: 0 0 0 10px rgba(185, 148, 112, 0); }
  100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(185, 148, 112, 0); }
`;

const float = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0px); }
`;

const CoverContainer = styled.div<{ $isOpened: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  background: linear-gradient(rgba(44, 54, 43, 0.7), rgba(44, 54, 43, 0.85)), url("/wedding_bg.png") no-repeat center center;
  background-size: cover;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  transition: transform 1s cubic-bezier(0.85, 0, 0.15, 1), opacity 0.8s ease;
  transform: ${props => props.$isOpened ? "translateY(-100vh)" : "translateY(0)"};
  opacity: ${props => props.$isOpened ? 0 : 1};
  pointer-events: ${props => props.$isOpened ? "none" : "all"};
  color: #fff;
  text-align: center;
  padding: 20px;
  box-sizing: border-box;
  overflow: hidden;
`;

const FloralFrame = styled.div`
  border: 2px solid rgba(185, 148, 112, 0.3);
  padding: 40px 30px;
  border-radius: 120px 120px 20px 20px;
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(10px);
  max-width: 450px;
  width: 90%;
  box-shadow: 0 20px 50px rgba(0,0,0,0.3);
  animation: ${fadeIn} 1.2s cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;

  &::before {
    content: '';
    position: absolute;
    top: 10px;
    left: 10px;
    right: 10px;
    bottom: 10px;
    border: 1px solid rgba(185, 148, 112, 0.15);
    border-radius: 110px 110px 15px 15px;
    pointer-events: none;
  }
`;

const Greeting = styled.p`
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 3px;
  color: #c5a880;
  margin-bottom: 20px;
`;

const Title = styled.h1`
  font-family: 'Playfair Display', serif;
  font-size: 32px;
  font-weight: 400;
  color: #ffffff;
  margin: 10px 0;
  letter-spacing: 1px;
`;

const CoupleNames = styled.h2`
  font-family: 'Alex Brush', cursive;
  font-size: 54px;
  color: #c5a880;
  margin: 25px 0;
  font-weight: 400;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
  animation: ${float} 4s ease-in-out infinite;
`;

const DateText = styled.p`
  font-family: 'Montserrat', sans-serif;
  font-size: 15px;
  letter-spacing: 2px;
  color: #e5e4e7;
  margin-bottom: 30px;
`;

const GuestBox = styled.div`
  margin-top: 25px;
  padding: 15px;
  border-top: 1px dashed rgba(185, 148, 112, 0.3);
  border-bottom: 1px dashed rgba(185, 148, 112, 0.3);
  background: rgba(255, 255, 255, 0.02);
`;

const GuestLabel = styled.span`
  font-family: 'Montserrat', sans-serif;
  font-size: 12px;
  color: #a9b388;
  display: block;
  margin-bottom: 8px;
  letter-spacing: 1px;
`;

const GuestName = styled.h3`
  font-family: 'Playfair Display', serif;
  font-size: 20px;
  font-weight: 600;
  color: #ffffff;
  margin: 0;
`;

const OpenButton = styled.button`
  margin-top: 35px;
  background: #b99470;
  color: #fff;
  border: none;
  padding: 14px 28px;
  font-size: 14px;
  font-family: 'Montserrat', sans-serif;
  font-weight: 600;
  letter-spacing: 2px;
  text-transform: uppercase;
  border-radius: 30px;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(185, 148, 112, 0.4);
  transition: all 0.3s ease;
  animation: ${pulse} 2s infinite;

  &:hover {
    background: #c5a880;
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(185, 148, 112, 0.6);
  }

  &:active {
    transform: translateY(1px);
  }
  
  display: flex;
  align-items: center;
  gap: 8px;
`;


interface CoverProps {
  isOpened: boolean;
  onOpen: () => void;
  config: WeddingConfig;
}

export default function Cover({ isOpened, onOpen, config }: CoverProps) {
  const [guestName, setGuestName] = useState<string>("");

  useEffect(() => {
    // Get guest name from URL e.g. ?to=Nama+Tamu
    const params = new URLSearchParams(window.location.search);
    const to = params.get("to");
    if (to) {
      setGuestName(to);
    }
  }, []);

  return (
    <CoverContainer $isOpened={isOpened}>
      <FloralFrame>
        <Greeting>{config.bannerTitle}</Greeting>
        <Title>The Wedding of</Title>
        <CoupleNames>{config.coupleTitle}</CoupleNames>
        <DateText>{config.weddingDateFormatted}</DateText>

        {guestName && (
          <GuestBox>
            <GuestLabel>Kepada Yth. Bapak/Ibu/Saudara/i:</GuestLabel>
            <GuestName>{guestName}</GuestName>
          </GuestBox>
        )}

        <OpenButton onClick={onOpen}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v20M17 17l-5 5-5-5"/>
          </svg>
          Buka Undangan
        </OpenButton>
      </FloralFrame>
    </CoverContainer>
  );
}
