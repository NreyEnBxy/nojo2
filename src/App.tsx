import React, { useState, useEffect, useRef } from 'react';

// --- IMAGE ASSETS ---
const PORTAL_BG = "https://res.cloudinary.com/dy5er7kv5/image/upload/q_auto/f_auto/v1779707217/image_1_vdzwae.png";
const CURTAIN_LEFT = "https://res.cloudinary.com/dy5er7kv5/image/upload/q_auto/f_auto/v1779706559/curtain_left_znkmva.png";
const CURTAIN_RIGHT = "https://res.cloudinary.com/dy5er7kv5/image/upload/q_auto/f_auto/v1779706564/curtain_right_paeyym.png";
const WORLD_BG = "https://res.cloudinary.com/dy5er7kv5/image/upload/q_auto/f_auto/v1779706392/image_2_gkcdlx.png";
const BOTTOM_CLOUDS = "https://res.cloudinary.com/dy5er7kv5/image/upload/q_auto/f_auto/v1779706555/bottom_clouds_xskut6.png";

const CARD_IMAGES = [
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_202601469-484f-af25-59168ad9a233.png&w=1280&q=85",
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260a101-4ded-a332-7d37707dbdd1.png&w=1280&q=85",
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_202600dfb-4ac9-a4ef-e74f301c329c.png&w=1280&q=85"
];

// --- CARD DATA ---
interface CardData {
  title: string;
  desc: string;
  color: string;
}

const CARDS: CardData[] = [
  { title: 'Hidden Realms', desc: 'Luminous sanctuaries unseen by wandering eyes', color: '#f3cdd6' },
  { title: 'Wild Solitudes', desc: 'Dissolve into untamed horizons and deep calm', color: '#dcedc2' },
  { title: 'Silent Havens', desc: 'Remote escapes far beyond ordinary reach', color: '#c3e3f4' },
  { title: 'Bespoke Quests', desc: 'Journeys shaped around your vision and soul', color: '#f0e4c0' },
  { title: 'Vivid Drifts', desc: 'Surreal passages through breathtaking terrain', color: '#dcd2f2' },
  { title: 'Mystic Crests', desc: 'Timeless ridgelines wrapped in cloud and myth', color: '#f3cdd6' },
  { title: 'Deep Currents', desc: 'Glowing depths alive with uncharted wonder', color: '#c3e3f4' },
  { title: 'Gilded Dusk', desc: 'Amber horizons that stretch past all reason', color: '#f0e4c0' },
  { title: 'Glassy Tides', desc: 'Calm waters holding skies of pure stillness', color: '#dcedc2' }
];

// --- MATHEMATICAL HELPERS ---
const easeInOut = (t: number): number => {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
};

const lerp = (a: number, b: number, t: number): number => {
  return a + (b - a) * t;
};

const clamp = (val: number, min: number, max: number): number => {
  return Math.max(min, Math.min(max, val));
};

// --- RESPONSIVE HOOK ---
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    setIsMobile(media.matches);
    const listener = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  return isMobile;
}

// --- STAR LOGO ---
const StarLogo = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" style={{ display: 'block' }}>
    <path d="M14 2l2.09 6.42H23l-5.45 3.96 2.09 6.42L14 14.84l-5.64 4.06 2.09-6.42L4.96 8.42h6.95L14 2z" fill="white" opacity="0.9" />
    <circle cx="14" cy="24" r="1.5" fill="white" opacity="0.6" />
    <circle cx="6" cy="6" r="1" fill="white" opacity="0.4" />
    <circle cx="22" cy="6" r="1" fill="white" opacity="0.4" />
  </svg>
);

// --- NAV LINK STYLE ---
const navLinkStyle = (fontSize: number): React.CSSProperties => ({
  fontFamily: "'Imprima', sans-serif",
  fontSize: `${fontSize}px`,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: '#fff',
  opacity: 0.9,
  textDecoration: 'none',
  transition: 'opacity 0.2s ease',
});

// --- ARC CARD SLIDER COMPONENT ---
interface ArcCardSliderProps {
  cards: CardData[];
  rotationOffset: number;
  isMobile: boolean;
}

const ArcCardSlider: React.FC<ArcCardSliderProps> = ({ cards, rotationOffset, isMobile }) => {
  const totalCards = cards.length;
  const cardSpacingDeg = isMobile ? 12 : 9;
  const centerIndex = Math.floor(totalCards / 2);
  const arcRadius = isMobile ? 700 : 1100;
  const cardW = isMobile ? 160 : 220;
  const cardH = isMobile ? 175 : 230;
  const halfW = cardW / 2;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'visible' }}>
      {cards.map((card, i) => {
        const baseDeg = (i - centerIndex) * cardSpacingDeg;
        const deg = baseDeg - rotationOffset + (centerIndex * cardSpacingDeg);
        const rad = (deg * Math.PI) / 180;
        const x = Math.sin(rad) * arcRadius;
        const y = arcRadius - Math.cos(rad) * arcRadius;

        // Position:
        // bottom: -y + (140 mobile / 200 desktop)px
        // left: calc(50% + x - halfW)
        // transform: rotate(deg)
        // transformOrigin: halfW arcRadius
        const bottomVal = -y + (isMobile ? 140 : 200);
        const borderRadius = isMobile ? '18px' : '26px';

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              bottom: `${bottomVal}px`,
              left: `calc(50% + ${x}px - ${halfW}px)`,
              width: `${cardW}px`,
              height: `${cardH}px`,
              borderRadius: borderRadius,
              backgroundColor: card.color,
              boxShadow: '0 8px 40px rgba(80,40,60,0.18)',
              transform: `rotate(${deg}deg)`,
              transformOrigin: `${halfW}px ${arcRadius}px`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: isMobile ? '16px' : '24px',
              color: '#3a2530',
              overflow: 'hidden',
            }}
          >
            {/* Top-right numbered circle */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
              <div
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  border: '1.5px solid rgba(80,50,60,0.3)',
                  color: 'rgba(80,50,60,0.6)',
                  fontFamily: "'Imprima', sans-serif",
                  fontSize: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </div>
            </div>

            {/* Bottom text */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: isMobile ? '4px' : '8px', textAlign: 'left' }}>
              <h3
                style={{
                  fontFamily: "'Viaoda Libre', serif",
                  fontSize: isMobile ? '22px' : '30px',
                  color: '#3a2530',
                  lineHeight: '1.1',
                  margin: 0,
                }}
              >
                {card.title}
              </h3>
              <p
                style={{
                  fontFamily: "'Imprima', sans-serif",
                  fontSize: isMobile ? '12px' : '15px',
                  color: 'rgba(58,37,48,0.65)',
                  lineHeight: '1.3',
                  margin: 0,
                }}
              >
                {card.desc}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// --- APP COMPONENT ---
export default function App() {
  const isMobile = useIsMobile();
  const [scrollProgress, setScrollProgress] = useState(0);

  // Entrance animation states
  const [uiVisible, setUiVisible] = useState(false);

  // Refs for tracking properties inside requestAnimationFrame without re-registering
  const curtainsOpenRef = useRef(false);
  const entranceDoneRef = useRef(false);
  const scrollProgressRef = useRef(0);
  const isMobileRef = useRef(isMobile);

  // Layer Refs
  const worldRef = useRef<HTMLImageElement>(null);
  const cloudsRef = useRef<HTMLImageElement>(null);
  const portalRef = useRef<HTMLImageElement>(null);
  const curtainLRef = useRef<HTMLImageElement>(null);
  const curtainRRef = useRef<HTMLImageElement>(null);

  // Mouse Parallax coordinates (lerped)
  const targetX = useRef(0);
  const targetY = useRef(0);
  const smoothX = useRef(0);
  const smoothY = useRef(0);

  // Keep refs in sync with state
  useEffect(() => {
    isMobileRef.current = isMobile;
  }, [isMobile]);

  // Entrance Animation Sequence timers
  useEffect(() => {
    const timer1 = setTimeout(() => {
      curtainsOpenRef.current = true;
    }, 100);

    const timer2 = setTimeout(() => {
      setUiVisible(true);
    }, 600);

    const timer3 = setTimeout(() => {
      entranceDoneRef.current = true;
    }, 2200);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  // Main scroll and mouse tracking RAF loop
  useEffect(() => {
    let animationFrameId: number;

    const handleMouseMove = (e: MouseEvent) => {
      targetX.current = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      targetY.current = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
    };

    const handleScroll = () => {
      const container = document.getElementById('outer-container');
      if (!container) return;
      const totalScrollable = container.scrollHeight - window.innerHeight;
      const progress = totalScrollable > 0 ? clamp(window.scrollY / totalScrollable, 0, 1) : 0;
      scrollProgressRef.current = progress;
      setScrollProgress(progress);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll);
    
    // Initial scroll sync
    handleScroll();

    const updateParallax = () => {
      // Smooth mouse position
      smoothX.current = smoothX.current + (targetX.current - smoothX.current) * 0.07;
      smoothY.current = smoothY.current + (targetY.current - smoothY.current) * 0.07;

      const ep = easeInOut(scrollProgressRef.current);
      const isMobileDevice = isMobileRef.current;

      // Layer 1: World Background
      if (worldRef.current) {
        const scaleVal = lerp(1, 1.18, ep);
        // Mouse offset: MAG.world = 6
        const mx = isMobileDevice ? 0 : -smoothX.current * 6;
        const my = isMobileDevice ? 0 : -smoothY.current * 6;
        worldRef.current.style.transform = `scale(${scaleVal}) translate(${mx}px, ${my}px)`;
      }

      // Layer 2: Bottom Clouds
      if (cloudsRef.current) {
        const scaleVal = lerp(1, 1.4, ep);
        // Mouse offset: MAG.clouds = 9 (Y dampened to 0.4x)
        const mx = isMobileDevice ? 0 : -smoothX.current * 9;
        const my = isMobileDevice ? 0 : -smoothY.current * 9 * 0.4;
        cloudsRef.current.style.transform = `scale(${scaleVal}) translate(${mx}px, ${my}px)`;
        // Opacity: fades from 0.7 to 1 in the first 5% of scroll
        const opacityVal = lerp(0.7, 1.0, clamp(scrollProgressRef.current / 0.05, 0, 1));
        cloudsRef.current.style.opacity = `${opacityVal}`;
      }

      // Layer 3: Portal Frame
      if (portalRef.current) {
        const scaleVal = lerp(1, 7.5, ep);
        // Mouse offset: MAG.portal = 7
        const mx = isMobileDevice ? 0 : -smoothX.current * 7;
        const my = isMobileDevice ? 0 : -smoothY.current * 7;
        portalRef.current.style.transform = `scale(${scaleVal}) translate(${mx}px, ${my}px)`;
        // Opacity: 1 until scroll 0.65, then fades to 0 by scroll 0.85
        const opacityVal = clamp(1 - (scrollProgressRef.current - 0.65) / 0.20, 0, 1);
        portalRef.current.style.opacity = `${opacityVal}`;
      }

      // Layer 4L: Curtain Left
      if (curtainLRef.current) {
        const isCurtainOpen = curtainsOpenRef.current;
        const isAnimationDone = entranceDoneRef.current;
        // On scroll: additional translateX via lerp(0, 150, ep)%, scale lerp(1, 1.3, ep)
        const scrollTx = lerp(0, -150, ep);
        const baseTx = isCurtainOpen ? -62 : 0;
        const totalTx = baseTx + scrollTx;
        const scaleVal = lerp(1, 1.3, ep);
        // Mouse offset: MAG.curtainL = 14 (Y dampened to 0.3x)
        const mx = isMobileDevice ? 0 : -smoothX.current * 14;
        const my = isMobileDevice ? 0 : -smoothY.current * 14 * 0.3;

        curtainLRef.current.style.transition = isAnimationDone ? 'none' : 'transform 1.8s cubic-bezier(0.16, 1, 0.3, 1)';
        curtainLRef.current.style.transform = `translateX(${totalTx}%) scale(${scaleVal}) translate(${mx}px, ${my}px)`;
      }

      // Layer 4R: Curtain Right
      if (curtainRRef.current) {
        const isCurtainOpen = curtainsOpenRef.current;
        const isAnimationDone = entranceDoneRef.current;
        // Mirror of Layer 4L (shifts right instead of left)
        const scrollTx = lerp(0, 150, ep);
        const baseTx = isCurtainOpen ? 62 : 0;
        const totalTx = baseTx + scrollTx;
        const scaleVal = lerp(1, 1.3, ep);
        // Mouse offset: MAG.curtainR = 14 (Y dampened to 0.3x)
        const mx = isMobileDevice ? 0 : -smoothX.current * 14;
        const my = isMobileDevice ? 0 : -smoothY.current * 14 * 0.3;

        curtainRRef.current.style.transition = isAnimationDone ? 'none' : 'transform 1.8s cubic-bezier(0.16, 1, 0.3, 1)';
        curtainRRef.current.style.transform = `translateX(${totalTx}%) scale(${scaleVal}) translate(${mx}px, ${my}px)`;
      }

      animationFrameId = requestAnimationFrame(updateParallax);
    };

    animationFrameId = requestAnimationFrame(updateParallax);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // --- SCENE OPACITIES ---
  const scene1Opacity = clamp(1 - scrollProgress / 0.22, 0, 1);
  const scene2Opacity = clamp((scrollProgress - 0.68) / 0.16, 0, 1);

  // --- ARCCARDSLIDER ROTATION ---
  const sliderProgress = clamp((scrollProgress - 0.70) / 0.30, 0, 1);
  const arcSweepDeg = (CARDS.length - 1) * 10;
  const rotationOffset = lerp(0, arcSweepDeg, sliderProgress);

  // --- REUSABLE SUBCOMPONENTS / LAYOUT STYLES ---
  const backdropBlurStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '44%',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    backgroundImage: 'linear-gradient(to top, rgba(0,0,0,0.65), rgba(0,0,0,0))',
    pointerEvents: 'none',
  };

  const renderPlayContent = (isDesktop: boolean) => {
    const circleSize = isDesktop ? '30px' : '26px';
    const fontSize = isDesktop ? '18px' : '13px';
    return (
      <div style={{
        position: 'absolute',
        bottom: '12px',
        left: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        zIndex: 2,
      }}>
        <div style={{
          width: circleSize,
          height: circleSize,
          borderRadius: '50%',
          backgroundColor: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
        }}>
          <svg width={isDesktop ? "10" : "8"} height={isDesktop ? "12" : "10"} viewBox="0 0 8 10" style={{ marginLeft: '2px' }}>
            <path d="M1 1l6 4-6 4z" fill="#0a0608" />
          </svg>
        </div>
        <span style={{
          color: '#ffffff',
          fontFamily: "'Imprima', sans-serif",
          fontSize: fontSize,
          fontWeight: '500',
          textShadow: '0 1px 4px rgba(0,0,0,0.6)',
        }}>
          View Reel
        </span>
      </div>
    );
  };

  const renderNumberContent = (isDesktop: boolean) => {
    const numSize = isDesktop ? '36px' : '28px';
    const labelSize = isDesktop ? '18px' : '11px';
    return (
      <div style={{
        position: 'absolute',
        bottom: '12px',
        left: '12px',
        right: '12px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        zIndex: 2,
      }}>
        <div style={{
          fontFamily: "'Viaoda Libre', serif",
          fontSize: numSize,
          color: '#ffffff',
          lineHeight: '1',
          textShadow: '0 1px 8px rgba(0,0,0,0.4)',
        }}>
          32
        </div>
        <div style={{
          fontFamily: "'Imprima', sans-serif",
          fontSize: labelSize,
          color: 'rgba(255,255,255,0.85)',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          marginTop: '2px',
          textShadow: '0 1px 4px rgba(0,0,0,0.4)',
          textAlign: 'left',
        }}>
          World Patrons
        </div>
      </div>
    );
  };

  const renderHeading = (isTablet: boolean) => {
    const line1Size = isTablet ? 'clamp(28px, 5vw, 44px)' : 'clamp(26px, 7vw, 42px)';
    const line2Size = isTablet ? 'clamp(60px, 12vw, 86px)' : 'clamp(52px, 16vw, 80px)';
    return (
      <h1 style={{
        fontFamily: "'Viaoda Libre', serif",
        color: '#3b1a0a',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        margin: 0,
      }}>
        <span style={{
          fontSize: line1Size,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          lineHeight: '1.2',
        }}>
          FALL <span style={{ color: '#6b2e0e', fontSize: '0.8em', margin: '0 4px', fontStyle: 'normal' }}>›</span> <span style={{ fontStyle: 'italic' }}>INTO</span>
        </span>
        <span style={{
          fontSize: line2Size,
          letterSpacing: '-0.02em',
          lineHeight: '1.0',
          textTransform: 'uppercase',
        }}>
          REVERIE
        </span>
      </h1>
    );
  };

  const renderSubtext = (isTablet: boolean) => {
    return (
      <p style={{
        fontFamily: "'Imprima', sans-serif",
        fontSize: isTablet ? '16px' : '15px',
        lineHeight: '1.625',
        color: '#5c2d0e',
        maxWidth: isTablet ? '400px' : '280px',
        textAlign: 'center',
        margin: '0 auto',
      }}>
        Crafting boundless digital worlds where the edge between AI, vision, and living myth dissolves.
      </p>
    );
  };

  const renderDots = (positionStyle: React.CSSProperties) => {
    return (
      <div style={{
        display: 'flex',
        gap: '6px',
        opacity: uiVisible ? 1 : 0,
        transition: 'opacity 0.9s ease 0.8s',
        ...positionStyle,
      }}>
        <div style={{ width: '28px', height: '4px', borderRadius: '2px', backgroundColor: 'rgba(255,255,255,0.9)' }} />
        <div style={{ width: '14px', height: '4px', borderRadius: '2px', backgroundColor: 'rgba(255,255,255,0.35)' }} />
        <div style={{ width: '14px', height: '4px', borderRadius: '2px', backgroundColor: 'rgba(255,255,255,0.35)' }} />
        <div style={{ width: '14px', height: '4px', borderRadius: '2px', backgroundColor: 'rgba(255,255,255,0.35)' }} />
      </div>
    );
  };

  return (
    <div id="outer-container" style={{ height: '480vh', position: 'relative', width: '100%' }}>
      
      {/* Sticky Viewport */}
      <div style={{
        position: 'sticky',
        top: 0,
        height: '100vh',
        width: '100%',
        overflow: 'hidden',
        backgroundColor: '#0a0608',
      }}>

        {/* Layer 1: World Background */}
        <img
          ref={worldRef}
          src={WORLD_BG}
          alt="World Background"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transformOrigin: '50% 50%',
            zIndex: 0,
          }}
        />

        {/* Layer 2.5: Arc Card Slider */}
        <div style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: isMobile ? '60px' : '80px',
          height: isMobile ? '260px' : '360px',
          overflow: 'visible',
          zIndex: 9,
          opacity: scene2Opacity,
          pointerEvents: scene2Opacity > 0.1 ? 'auto' : 'none',
        }}>
          <ArcCardSlider cards={CARDS} rotationOffset={rotationOffset} isMobile={isMobile} />
        </div>

        {/* Layer 2: Bottom Clouds */}
        <img
          ref={cloudsRef}
          src={BOTTOM_CLOUDS}
          alt="Bottom Clouds"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            width: '100%',
            height: 'auto',
            transformOrigin: '50% 100%',
            zIndex: 10,
          }}
        />

        {/* Layer 3: Portal Frame */}
        <img
          ref={portalRef}
          src={PORTAL_BG}
          alt="Portal Frame"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transformOrigin: '52% 38%',
            zIndex: 15,
          }}
        />

        {/* Layer 3.5: Bottom Fade */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '40%',
          backgroundImage: 'linear-gradient(to top, rgba(0,0,0,0.45) 0%, transparent 100%)',
          pointerEvents: 'none',
          zIndex: 16,
        }} />

        {/* Layer 4L: Curtain Left */}
        <img
          ref={curtainLRef}
          src={CURTAIN_LEFT}
          alt="Curtain Left"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'right center',
            transformOrigin: 'left center',
            zIndex: 16,
          }}
        />

        {/* Layer 4R: Curtain Right */}
        <img
          ref={curtainRRef}
          src={CURTAIN_RIGHT}
          alt="Curtain Right"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'left center',
            transformOrigin: 'right center',
            zIndex: 16,
          }}
        />

        {/* Top Fade Gradient */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '42vh',
          backgroundImage: 'linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, transparent 100%)',
          pointerEvents: 'none',
          zIndex: 45,
        }} />

        {/* NAVIGATION */}
        <nav style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 50,
          pointerEvents: 'auto',
        }}>
          {/* Mobile Navigation */}
          <div className="md:hidden" style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '18px 20px',
          }}>
            <a href="#" style={navLinkStyle(11)}>Explore</a>
            <StarLogo />
            <a href="#" style={navLinkStyle(11)}>Connect</a>
          </div>

          {/* Desktop/Tablet Navigation */}
          <div className="hidden md:flex" style={{
            width: '100%',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '22px 48px',
          }}>
            <div style={{ display: 'flex', gap: '36px', alignItems: 'center' }}>
              {["Worlds", "Atelier", "Immersions"].map(link => (
                <a key={link} href="#" style={navLinkStyle(12)}>{link}</a>
              ))}
            </div>
            <StarLogo />
            <div style={{ display: 'flex', gap: '36px', alignItems: 'center' }}>
              {["Craft", "Codex", "Connect"].map(link => (
                <a key={link} href="#" style={navLinkStyle(12)}>{link}</a>
              ))}
            </div>
          </div>
        </nav>

        {/* SCENE 1 UI */}
        <div style={{
          position: 'absolute',
          inset: 0,
          opacity: scene1Opacity,
          zIndex: 20,
          pointerEvents: scene1Opacity > 0.1 ? 'auto' : 'none',
        }}>
          
          {/* Mobile layout */}
          <div className="md:hidden" style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '80px 24px 100px',
            gap: '24px',
            opacity: uiVisible ? 0.9 : 0,
            transform: uiVisible ? 'translateY(0)' : 'translateY(24px)',
            transition: 'opacity 0.9s ease 0.3s, transform 0.9s ease 0.3s',
          }}>
            {renderHeading(false)}
            {renderSubtext(false)}
            
            {/* Single Card */}
            <div style={{
              width: '140px',
              height: '140px',
              borderRadius: '22px',
              backgroundImage: `url(${CARD_IMAGES[0]})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              position: 'relative',
              overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '60%',
                backgroundImage: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)',
              }} />
              {renderPlayContent(false)}
            </div>

            {renderDots({
              position: 'absolute',
              bottom: '28px',
              left: '50%',
              transform: 'translateX(-50%)',
            })}
          </div>

          {/* Tablet layout */}
          <div className="hidden md:flex xl:hidden" style={{
            position: 'absolute',
            inset: 0,
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '80px 32px 96px',
            gap: '28px',
            opacity: uiVisible ? 1 : 0,
            transform: uiVisible ? 'translateY(0)' : 'translateY(24px)',
            transition: 'opacity 0.9s ease 0.3s, transform 0.9s ease 0.3s',
          }}>
            {renderHeading(true)}
            {renderSubtext(true)}

            {/* Three cards row */}
            <div style={{ display: 'flex', gap: '14px' }}>
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  style={{
                    width: '140px',
                    height: '140px',
                    borderRadius: '22px',
                    backgroundImage: `url(${CARD_IMAGES[idx]})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: '60%',
                    backgroundImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 50%, transparent 100%)',
                    zIndex: 1,
                  }} />
                  <div style={backdropBlurStyle} />
                  {idx === 1 ? renderNumberContent(false) : renderPlayContent(false)}
                </div>
              ))}
            </div>

            {renderDots({
              position: 'absolute',
              bottom: '28px',
              left: '50%',
              transform: 'translateX(-50%)',
            })}
          </div>

          {/* Desktop layout */}
          <div className="hidden xl:block" style={{ position: 'absolute', inset: 0 }}>
            {/* Heading Block */}
            <div style={{
              position: 'absolute',
              top: '46%',
              left: '60px',
              maxWidth: '440px',
              transform: uiVisible ? 'translateY(-50%)' : 'translateY(-40%)',
              opacity: uiVisible ? 1 : 0,
              transition: 'opacity 0.9s ease 0.3s, transform 0.9s ease 0.3s',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: '16px',
            }}>
              <h1 style={{
                fontFamily: "'Viaoda Libre', serif",
                color: '#ffffff',
                textShadow: '0 2px 24px rgba(0,0,0,0.7), 0 1px 4px rgba(0,0,0,0.9)',
                margin: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
              }}>
                <span style={{
                  fontSize: 'clamp(32px, 4.5vw, 54px)',
                  lineHeight: '1.1',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}>
                  FALL <span style={{ color: 'rgba(255,220,180,0.7)', fontSize: '0.8em', margin: '0 4px', fontStyle: 'normal' }}>›</span> <span style={{ fontStyle: 'italic' }}>INTO</span>
                </span>
                <span style={{
                  fontSize: 'clamp(50px, 7.5vw, 88px)',
                  lineHeight: '0.9',
                  letterSpacing: '-0.02em',
                  textTransform: 'uppercase',
                }}>
                  REVERIE
                </span>
              </h1>
              <p style={{
                fontFamily: "'Imprima', sans-serif",
                fontSize: '18px',
                lineHeight: '1.7',
                color: 'rgba(255,245,235,0.88)',
                maxWidth: '300px',
                textShadow: '0 1px 12px rgba(0,0,0,0.8)',
                margin: 0,
                textAlign: 'left',
              }}>
                Crafting boundless digital worlds where the edge between AI, vision, and living myth dissolves.
              </p>
            </div>

            {/* Cards Block */}
            <div style={{
              position: 'absolute',
              right: '40px',
              top: '50%',
              transform: uiVisible ? 'translateY(-50%)' : 'translateY(-40%)',
              opacity: uiVisible ? 1 : 0,
              transition: 'opacity 0.9s ease 0.55s, transform 0.9s ease 0.55s',
              display: 'flex',
              gap: '12px',
            }}>
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  style={{
                    width: '158px',
                    height: '158px',
                    borderRadius: '28px',
                    backgroundImage: `url(${CARD_IMAGES[idx]})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.45)',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: '60%',
                    backgroundImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 50%, transparent 100%)',
                    zIndex: 1,
                  }} />
                  <div style={backdropBlurStyle} />
                  {idx === 1 ? renderNumberContent(true) : renderPlayContent(true)}
                </div>
              ))}
            </div>

            {/* Dots */}
            {renderDots({
              position: 'absolute',
              bottom: '40px',
              left: '60px',
            })}

            {/* Scroll Cue */}
            <div style={{
              position: 'absolute',
              bottom: '36px',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              opacity: uiVisible ? 1 : 0,
              transition: 'opacity 0.9s ease 0.9s',
            }}>
              <span style={{
                fontSize: '10px',
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.6)',
                fontFamily: "'Imprima', sans-serif",
              }}>
                DESCEND
              </span>
              <div className="animate-bobUp" style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                border: '1.5px solid rgba(255,255,255,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
                  <path d="M1 1.5L6 6.5L11 1.5" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

          </div>

        </div>

        {/* SCENE 2 UI */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: isMobile ? '8vh' : '12vh',
          pointerEvents: 'none',
          opacity: scene2Opacity,
          zIndex: 46,
        }}>
          <h2 style={{
            fontFamily: "'Viaoda Libre', serif",
            fontSize: isMobile ? 'clamp(28px, 8vw, 44px)' : 'clamp(38px, 6.5vw, 78px)',
            color: '#fff',
            letterSpacing: '0.03em',
            lineHeight: 1.05,
            textShadow: '0 2px 20px rgba(0,0,0,0.4)',
            textAlign: 'center',
            maxWidth: '90%',
            margin: 0,
          }}>
            FORGE BEYOND THE REAL
          </h2>
          <p style={{
            fontFamily: "'Imprima', sans-serif",
            fontSize: isMobile ? '14px' : '20px',
            lineHeight: 1.6,
            letterSpacing: '-0.01em',
            maxWidth: isMobile ? '260px' : '480px',
            color: 'rgba(255,255,255,0.82)',
            textAlign: 'center',
            marginTop: '16px',
            marginRight: 'auto',
            marginLeft: 'auto',
          }}>
            Singular voyages to astonishing destinations, shaped for those who seek beauty beyond the ordinary and the known.
          </p>
        </div>

      </div>

    </div>
  );
}
