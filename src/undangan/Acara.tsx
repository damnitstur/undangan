import { useState, useEffect } from "react";
import styled from "styled-components";
import type { WeddingConfig } from "./config";

const Section = styled.section`
  padding: 80px 20px;
  background: #f4f3ec;
  color: #2c362b;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
`;

const DecorativeFlower = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  opacity: 0.05;
  background-image: url("/wedding_bg.png");
  background-repeat: no-repeat;
  background-position: top left;
  background-size: 300px;
`;

const Title = styled.h2`
  font-family: 'Playfair Display', serif;
  font-size: 36px;
  font-weight: 500;
  color: #2c362b;
  margin-bottom: 10px;
  text-align: center;
`;

const Subtitle = styled.p`
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  letter-spacing: 2px;
  color: #5f6f52;
  text-transform: uppercase;
  margin-bottom: 50px;
  text-align: center;
`;

const CountdownContainer = styled.div`
  display: flex;
  gap: 15px;
  margin-bottom: 60px;
  max-width: 500px;
  width: 100%;
  justify-content: center;
`;

const CountdownItem = styled.div`
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
  border-radius: 16px;
  width: 80px;
  height: 90px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border: 1px solid rgba(185, 148, 112, 0.2);
`;

const CountdownNum = styled.span`
  font-family: 'Playfair Display', serif;
  font-size: 28px;
  font-weight: 600;
  color: #b99470;
`;

const CountdownLabel = styled.span`
  font-family: 'Montserrat', sans-serif;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #5f6f52;
  margin-top: 4px;
`;

const CardsGrid = styled.div`
  display: flex;
  gap: 30px;
  max-width: 900px;
  width: 100%;
  justify-content: center;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
  }
`;

const Card = styled.div`
  flex: 1;
  background: #ffffff;
  border: 1px solid rgba(185, 148, 112, 0.25);
  border-radius: 24px;
  padding: 40px 30px;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  position: relative;
  transition: transform 0.3s ease;

  &:hover {
    transform: translateY(-5px);
  }

  &::after {
    content: '';
    position: absolute;
    top: 10px;
    left: 10px;
    right: 10px;
    bottom: 10px;
    border: 1px solid rgba(185, 148, 112, 0.1);
    border-radius: 16px;
    pointer-events: none;
  }
`;

const CardTitle = styled.h3`
  font-family: 'Playfair Display', serif;
  font-size: 24px;
  color: #b99470;
  margin-bottom: 20px;
  font-weight: 500;
`;

const InfoRow = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  line-height: 1.6;
  color: #5f6f52;

  svg {
    margin-bottom: 8px;
    color: #b99470;
  }
`;

const BoldText = styled.span`
  font-weight: 600;
  color: #2c362b;
  display: block;
`;

const Divider = styled.div`
  width: 40px;
  height: 1px;
  background: rgba(185, 148, 112, 0.4);
  margin: 15px 0;
`;

const Button = styled.a`
  margin-top: auto;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #5f6f52;
  color: #fff;
  padding: 12px 24px;
  border-radius: 30px;
  font-family: 'Montserrat', sans-serif;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 10px rgba(95, 111, 82, 0.2);

  &:hover {
    background: #2c362b;
    transform: translateY(-2px);
  }
`;

interface AcaraProps {
  config: WeddingConfig;
}

export default function Acara({ config }: AcaraProps) {
  const targetDate = new Date(config.weddingDateISO).getTime();
  
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        clearInterval(timer);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        setTimeLeft({ days, hours, minutes, seconds });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  // Generate dynamic google calendar link
  let googleCalendarUrl = "#";
  try {
    const dateObj = new Date(config.weddingDateISO);
    const formattedDateUTC = dateObj.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const endDateObj = new Date(dateObj.getTime() + 3 * 60 * 60 * 1000);
    const formattedEndDateUTC = endDateObj.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=The+Wedding+of+${encodeURIComponent(config.coupleTitle)}&dates=${formattedDateUTC}/${formattedEndDateUTC}&details=Pernikahan+${encodeURIComponent(config.coupleTitle)}.+Kami+tunggu+kehadirannya!&location=${encodeURIComponent(config.resepsi.locationName + ", " + config.resepsi.address)}`;
  } catch (e) {
    console.error("Failed to generate Google Calendar URL", e);
  }

  return (
    <Section id="acara">
      <DecorativeFlower />
      <Title>Informasi Acara</Title>
      <Subtitle>Menuju Hari Bahagia Kami</Subtitle>

      <CountdownContainer>
        <CountdownItem>
          <CountdownNum>{timeLeft.days}</CountdownNum>
          <CountdownLabel>Hari</CountdownLabel>
        </CountdownItem>
        <CountdownItem>
          <CountdownNum>{timeLeft.hours}</CountdownNum>
          <CountdownLabel>Jam</CountdownLabel>
        </CountdownItem>
        <CountdownItem>
          <CountdownNum>{timeLeft.minutes}</CountdownNum>
          <CountdownLabel>Menit</CountdownLabel>
        </CountdownItem>
        <CountdownItem>
          <CountdownNum>{timeLeft.seconds}</CountdownNum>
          <CountdownLabel>Detik</CountdownLabel>
        </CountdownItem>
      </CountdownContainer>

      <CardsGrid>
        <Card>
          <CardTitle>Akad Nikah</CardTitle>
          <InfoRow>
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <BoldText>{config.akad.date}</BoldText>
            <span>{config.akad.time}</span>
          </InfoRow>
          <Divider />
          <InfoRow>
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
            <BoldText>{config.akad.locationName}</BoldText>
            <span>{config.akad.address}</span>
          </InfoRow>
          <Button href={config.akad.mapsUrl} target="_blank" rel="noopener noreferrer">
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/>
              <line x1="9" y1="3" x2="9" y2="18"/>
              <line x1="15" y1="6" x2="15" y2="21"/>
            </svg>
            Petunjuk Lokasi
          </Button>
        </Card>

        <Card>
          <CardTitle>Resepsi</CardTitle>
          <InfoRow>
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <BoldText>{config.resepsi.date}</BoldText>
            <span>{config.resepsi.time}</span>
          </InfoRow>
          <Divider />
          <InfoRow>
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
            <BoldText>{config.resepsi.locationName}</BoldText>
            <span>{config.resepsi.address}</span>
          </InfoRow>
          <Button href={googleCalendarUrl} target="_blank" rel="noopener noreferrer">
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M19 4h-1V3c0-.55-.45-1-1-1s-1 .45-1 1v1H8V3c0-.55-.45-1-1-1s-1 .45-1 1v1H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"/>
            </svg>
            Ingatkan Kalender
          </Button>
        </Card>
      </CardsGrid>
    </Section>
  );
}
