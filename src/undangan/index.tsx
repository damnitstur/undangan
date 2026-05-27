import { useState, useRef, useEffect } from "react";
import styled, { keyframes, css } from "styled-components";
import Cover from "./Cover";
import Mempelai from "./Mempelai";
import Acara from "./Acara";
import Galeri from "./Galeri";
import BukuTamu from "./BukuTamu";
import { getInvitationConfig, type WeddingConfig } from "./config";

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const MainWrapper = styled.div`
  background: #faf8f5;
  min-height: 100vh;
  position: relative;
  font-family: 'Montserrat', sans-serif;
  color: #2c362b;
  overflow-x: hidden;
`;

const ContentContainer = styled.div<{ $isOpened: boolean }>`
  opacity: ${props => props.$isOpened ? 1 : 0};
  transition: opacity 1s ease-in-out;
  padding-bottom: 80px; /* Spacer for floating bottom nav */
`;

/* Floating Music Player */
const MusicPlayerContainer = styled.div`
  position: fixed;
  bottom: 90px;
  right: 20px;
  z-index: 99;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const MusicDisc = styled.button<{ $isPlaying: boolean }>`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #b99470;
  border: 3px solid #faf8f5;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
  display: flex;
  justify-content: center;
  align-items: center;
  color: #ffffff;
  cursor: pointer;
  outline: none;
  animation: ${props => props.$isPlaying ? css`${spin} 4s linear infinite` : "none"};
  transition: transform 0.3s ease;

  &:hover {
    transform: scale(1.08);
  }
`;

/* Floating Bottom Navigation Bar */
const BottomNav = styled.nav<{ $visible: boolean }>`
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(185, 148, 112, 0.25);
  padding: 10px 20px;
  border-radius: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  display: flex;
  gap: 20px;
  z-index: 98;
  opacity: ${props => props.$visible ? 1 : 0};
  transform: translate(-50%, ${props => props.$visible ? "0" : "50px"});
  pointer-events: ${props => props.$visible ? "auto" : "none"};
  transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
`;

const NavItem = styled.a`
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #5f6f52;
  text-decoration: none;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.5px;
  transition: color 0.3s;

  &:hover {
    color: #b99470;
  }

  svg {
    margin-bottom: 4px;
    transition: transform 0.3s;
  }

  &:hover svg {
    transform: translateY(-2px);
  }
`;

const HeaderBanner = styled.header`
  width: 100%;
  height: 60vh;
  background: linear-gradient(rgba(44, 54, 43, 0.5), rgba(44, 54, 43, 0.7)), url("/wedding_bg.png") no-repeat center center;
  background-size: cover;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #fff;
  text-align: center;
  padding: 20px;
  box-sizing: border-box;
`;

const BannerTitle = styled.span`
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  letter-spacing: 4px;
  text-transform: uppercase;
  color: #c5a880;
  margin-bottom: 15px;
`;

const BannerNames = styled.h1`
  font-family: 'Alex Brush', cursive;
  font-size: 64px;
  color: #ffffff;
  margin: 10px 0;
  font-weight: 400;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
`;

const BannerDate = styled.p`
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  letter-spacing: 3px;
  color: #e5e4e7;
`;

const Footer = styled.footer`
  padding: 40px 20px;
  background: #2c362b;
  color: #faf8f5;
  text-align: center;
  font-family: 'Montserrat', sans-serif;
  font-size: 13px;
  letter-spacing: 1px;
`;

const FooterTitle = styled.h4`
  font-family: 'Alex Brush', cursive;
  font-size: 32px;
  color: #b99470;
  margin-bottom: 10px;
  font-weight: 400;
`;

export default function DigitalInvitation() {
  const [isOpened, setIsOpened] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [config, setConfig] = useState<WeddingConfig | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const activeConfig = getInvitationConfig();
    setConfig(activeConfig);
    document.title = activeConfig.coupleTitle;

    // Instantiate audio object
    audioRef.current = new Audio("/wedding_music.mp3");
    audioRef.current.loop = true;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handleOpen = () => {
    setIsOpened(true);
    setIsPlaying(true);
    if (audioRef.current) {
      audioRef.current.play().catch(err => {
        console.log("Autoplay blocked by browser. User interaction needed.", err);
      });
    }
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  if (!config) return <MainWrapper>Memuat...</MainWrapper>;

  return (
    <MainWrapper>
      <Cover isOpened={isOpened} onOpen={handleOpen} config={config} />

      <ContentContainer $isOpened={isOpened}>
        <HeaderBanner>
          <BannerTitle>{config.bannerTitle}</BannerTitle>
          <BannerNames>{config.coupleTitle}</BannerNames>
          <BannerDate>{config.weddingDateFormatted}</BannerDate>
        </HeaderBanner>

        <Mempelai config={config} />
        <Acara config={config} />
        <Galeri />
        <BukuTamu config={config} />

        <Footer>
          <FooterTitle>{config.coupleTitle}</FooterTitle>
          <p>© 2026 The Wedding of {config.coupleTitle}. All Rights Reserved.</p>
        </Footer>
      </ContentContainer>

      {/* Floating music controls */}
      {isOpened && (
        <MusicPlayerContainer>
          <MusicDisc $isPlaying={isPlaying} onClick={toggleMusic} aria-label="Toggle Music">
            {isPlaying ? (
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="4" width="4" height="16" rx="1"/>
                <rect x="14" y="4" width="4" height="16" rx="1"/>
              </svg>
            ) : (
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
              </svg>
            )}
          </MusicDisc>
        </MusicPlayerContainer>
      )}

      {/* Floating navigation bar */}
      <BottomNav $visible={isOpened}>
        <NavItem href="#mempelai">
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          Mempelai
        </NavItem>
        <NavItem href="#acara">
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          Acara
        </NavItem>
        <NavItem href="#galeri">
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
          Galeri
        </NavItem>
        <NavItem href="#rsvp">
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          RSVP
        </NavItem>
      </BottomNav>
    </MainWrapper>
  );
}
