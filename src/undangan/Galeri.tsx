import React from "react";
import styled from "styled-components";

const Section = styled.section`
  padding: 80px 20px;
  background: #faf8f5;
  color: #2c362b;
  display: flex;
  flex-direction: column;
  align-items: center;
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

const GalleryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  max-width: 1000px;
  width: 100%;
  margin-bottom: 80px;

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, 1fr);
  }
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const GalleryCard = styled.div<{ $gradient: string }>`
  height: 250px;
  background: ${props => props.$gradient};
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  padding: 20px;
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-8px) scale(1.02);
    box-shadow: 0 15px 30px rgba(95, 111, 82, 0.2);
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(44, 54, 43, 0.2);
    transition: background 0.3s ease;
  }

  &:hover::before {
    background: rgba(44, 54, 43, 0.4);
  }
`;

const FloatingOrnaments = styled.div`
  position: absolute;
  top: 15px;
  right: 15px;
  color: rgba(255, 255, 255, 0.6);
`;

const GalleryLabel = styled.span`
  font-family: 'Playfair Display', serif;
  font-size: 18px;
  font-weight: 500;
  color: #ffffff;
  z-index: 1;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
  letter-spacing: 0.5px;
`;

const GalleryYear = styled.span`
  font-family: 'Montserrat', sans-serif;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.85);
  text-transform: uppercase;
  letter-spacing: 1.5px;
  margin-top: 5px;
  z-index: 1;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
`;

const TimelineContainer = styled.div`
  max-width: 650px;
  width: 100%;
  position: relative;
  padding: 20px 0;

  &::before {
    content: '';
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 0;
    width: 2px;
    background: rgba(185, 148, 112, 0.3);
    transform: translateX(-50%);

    @media (max-width: 600px) {
      left: 20px;
      transform: none;
    }
  }
`;

const TimelineItem = styled.div<{ $reverse?: boolean }>`
  display: flex;
  margin-bottom: 40px;
  justify-content: ${props => props.$reverse ? "flex-end" : "flex-start"};
  position: relative;
  width: 100%;

  @media (max-width: 600px) {
    justify-content: flex-start;
    padding-left: 45px;
    box-sizing: border-box;
  }
`;

const TimelineDot = styled.div`
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #b99470;
  border: 4px solid #faf8f5;
  position: absolute;
  left: 50%;
  top: 15px;
  transform: translateX(-50%);
  z-index: 2;
  box-shadow: 0 0 0 2px rgba(185, 148, 112, 0.4);

  @media (max-width: 600px) {
    left: 20px;
    transform: translateX(-50%);
  }
`;

const TimelineCard = styled.div<{ $reverse?: boolean }>`
  width: 45%;
  background: #ffffff;
  padding: 20px;
  border-radius: 16px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.03);
  border: 1px solid rgba(185, 148, 112, 0.15);
  text-align: ${props => props.$reverse ? "left" : "right"};

  @media (max-width: 600px) {
    width: 100%;
    text-align: left;
  }
`;

const TimelineDate = styled.span`
  font-family: 'Montserrat', sans-serif;
  font-size: 12px;
  font-weight: 700;
  color: #b99470;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const TimelineTitle = styled.h4`
  font-family: 'Playfair Display', serif;
  font-size: 18px;
  font-weight: 600;
  margin: 6px 0 10px;
  color: #2c362b;
`;

const TimelineDesc = styled.p`
  font-family: 'Montserrat', sans-serif;
  font-size: 13px;
  line-height: 1.6;
  color: #6b6375;
`;

export default function Galeri() {
  const photos = [
    { label: "Pertemuan Pertama", year: "Januari 2024", grad: "linear-gradient(135deg, #a9b388, #5f6f52)" },
    { label: "Kisah Kita Dimulai", year: "Desember 2024", grad: "linear-gradient(135deg, #b99470, #a9b388)" },
    { label: "Ikatan Pertunangan", year: "Juli 2025", grad: "linear-gradient(135deg, #c5a880, #5f6f52)" },
    { label: "Menuju Halal", year: "Desember 2026", grad: "linear-gradient(135deg, #5f6f52, #2c362b)" }
  ];

  return (
    <Section id="galeri">
      <Title>Galeri & Kisah Kami</Title>
      <Subtitle>Momen Indah yang Terukir</Subtitle>

      <GalleryGrid>
        {photos.map((p, idx) => (
          <GalleryCard key={idx} $gradient={p.grad}>
            <FloatingOrnaments>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"/>
                <path d="m12 8-2 4h4l-2 4"/>
              </svg>
            </FloatingOrnaments>
            <GalleryLabel>{p.label}</GalleryLabel>
            <GalleryYear>{p.year}</GalleryYear>
          </GalleryCard>
        ))}
      </GalleryGrid>

      <TimelineContainer>
        <TimelineItem $reverse={false}>
          <TimelineDot />
          <TimelineCard $reverse={false}>
            <TimelineDate>Januari 2024</TimelineDate>
            <TimelineTitle>Pertama Kali Bertemu</TimelineTitle>
            <TimelineDesc>
              Takdir mempertemukan kami di sebuah kedai kopi hangat di sudut kota. Obrolan sederhana melahirkan kesamaan visi.
            </TimelineDesc>
          </TimelineCard>
        </TimelineItem>

        <TimelineItem $reverse={true}>
          <TimelineDot />
          <TimelineCard $reverse={true}>
            <TimelineDate>Desember 2024</TimelineDate>
            <TimelineTitle>Menjalin Komitmen</TimelineTitle>
            <TimelineDesc>
              Melihat kesungguhan satu sama lain, kami memutuskan untuk melangkah bersama dengan komitmen yang utuh.
            </TimelineDesc>
          </TimelineCard>
        </TimelineItem>

        <TimelineItem $reverse={false}>
          <TimelineDot />
          <TimelineCard $reverse={false}>
            <TimelineDate>Juli 2025</TimelineDate>
            <TimelineTitle>Lamaran & Pertunangan</TimelineTitle>
            <TimelineDesc>
              Di hadapan kedua keluarga besar, cincin melingkar di jari manis manis sebagai simbol keseriusan untuk membina rumah tangga.
            </TimelineDesc>
          </TimelineCard>
        </TimelineItem>

        <TimelineItem $reverse={true}>
          <TimelineDot />
          <TimelineCard $reverse={true}>
            <TimelineDate>Desember 2026</TimelineDate>
            <TimelineTitle>Pernikahan Suci</TimelineTitle>
            <TimelineDesc>
              Hari ini kami berikrar janji suci pernikahan untuk melangkah bersama selamanya, sehidup semati, sakinah mawaddah warahmah.
            </TimelineDesc>
          </TimelineCard>
        </TimelineItem>
      </TimelineContainer>
    </Section>
  );
}
