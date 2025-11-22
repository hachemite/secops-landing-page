import React, { useLayoutEffect, useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styled from "styled-components";

// --- DATA ---
const images = [
  "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=400&h=600&fit=crop",
];

const titles = [
  "Sweatshirts",
  "Ethnic Wear",
  "Man Basics",
  "Tops",
  "Blazers",
];

const altTitles = [
  "Street_V.01",
  "Tradition_X",
  "Core_Sys",
  "Upper_Lyr",
  "Corp_Armor",
];

const productLinks = [
  "https://google.com",
  "https://apple.com",
  "https://amazon.com",
  "https://meta.com",
  "https://netflix.com",
];

// --- STYLES ---

const Section = styled(motion.section)`
  min-height: 100vh;
  height: auto;
  width: 100%;
  margin: 0 auto;
  overflow: hidden;
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
  position: relative;
`;

const MainTitle = styled.h1`
  font-size: 3rem;
  font-family: "Kaushan Script", cursive;
  font-weight: 300;
  color: #000;
  text-shadow: 1px 1px 1px #fff;
  position: absolute;
  top: 1rem;
  left: 5%;
  z-index: 11;

  @media (max-width: 64em) { font-size: 2.5rem; }
  @media (max-width: 48em) { font-size: 2rem; }
`;

const Left = styled.div`
  width: 35%;
  background-color: #fff;
  color: #000;
  min-height: 100vh;
  z-index: 10;
  position: fixed;
  left: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  p {
    font-size: 1.2rem;
    font-weight: 300;
    width: 80%;
    margin: 0 auto;
  }
  @media (max-width: 48em) {
    width: 40%;
    p { font-size: 0.9rem; }
  }
`;

const Right = styled.div`
  position: absolute;
  left: 35%;
  padding-left: 30%;
  background-color: #f5f5f5;
  min-height: 100vh;
  display: flex;
  justify-content: flex-start;
  align-items: center;
`;

// INVISIBLE SCANNER (Logic Only)
const Scanner = styled.div`
  position: fixed;
  right: 35%;
  top: 50%;
  transform: translateY(-50%);
  width: 2px;
  height: 650px;
  z-index: 100;
  pointer-events: none;
  background: transparent; /* Made transparent as requested */
  opacity: 0; 
`;

const Item = styled(motion.div)`
  display: inline-block;
  width: 20rem;
  margin-right: 6rem;
  position: relative;
  @media (max-width: 48em) { width: 15rem; }
`;

// TEXT SCRAMBLER STYLES
const TitleWrapper = styled.div`
  text-align: center;
  margin-top: 1rem;
  cursor: pointer;
  min-height: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
`;

const StyledText = styled.h1`
  font-weight: 500;
  color: #000;
  transition: all 0.3s ease;
  
  &.alt-mode {
    font-family: "Courier New", monospace;
    font-size: 0.9rem; /* Smaller as requested */
    font-weight: bold;
    letter-spacing: 2px;
    color: #333;
  }
`;

const ImageWrapper = styled.div`
  position: relative;
  width: 100%;
  height: 600px;
  overflow: hidden;
  cursor: pointer; /* Shows clickable */
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
`;

const NormalImage = styled.img`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  clip-path: ${props => props.$clipPath || 'inset(0 0 0 0)'};
  transition: filter 0.3s ease;
  filter: brightness(1.1) contrast(1.1);

  &:hover {
    filter: brightness(1.2) contrast(1.2);
  }
`;

const AsciiOverlay = styled.pre`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  font-family: "Courier New", monospace;
  font-size: 10px; /* Increased slightly for density */
  line-height: 10px;
  font-weight: bold;
  color: rgba(0, 255, 255, 0.95);
  background: #111; /* Solid dark background behind glitch */
  overflow: hidden;
  white-space: pre;
  clip-path: ${props => props.$clipPath || 'inset(0 100% 0 0)'};
  text-shadow: 
    2px 0px 1px rgba(255,0,0,0.5),
    -2px 0px 1px rgba(0,0,255,0.5);
  pointer-events: none;
  letter-spacing: 0px;
`;

// --- LOGIC HELPERS ---

// Improved Randomizer
const generateAsciiArt = (width, height, seed) => {
  const chars = "█▓▒░@#%*+=:-. ";
  const glitchChars = "X01$"; // Add some "tech" noise
  let result = "";
  // Density calculation
  const rows = Math.floor(height / 10);
  const cols = Math.floor(width / 6); 

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      // Use seed to make every image pattern unique
      const noise = Math.random() * seed; 
      
      // Create wavy pattern
      const density = Math.sin(i * 0.15 + noise) * Math.cos(j * 0.1 + noise);
      
      let char;
      if (Math.random() > 0.98) {
         char = glitchChars[Math.floor(Math.random() * glitchChars.length)];
      } else if (density > 0.6) {
        char = chars[Math.floor(Math.random() * 3)]; // Heavy
      } else if (density > 0.2) {
        char = chars[Math.floor(Math.random() * 5) + 3]; // Medium
      } else {
        char = chars[Math.floor(Math.random() * 6) + 8]; // Light
      }
      result += char;
    }
    result += "\n";
  }
  return result;
};

// Scramble Text Component
const ScrambleText = ({ text, altText }) => {
  const [display, setDisplay] = useState(text);
  const [isHovered, setIsHovered] = useState(false);
  const intervalRef = useRef(null);
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*";

  const startScramble = () => {
    setIsHovered(true);
    let iteration = 0;
    clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setDisplay(prev => 
        altText
          .split("")
          .map((letter, index) => {
            if (index < iteration) {
              return altText[index];
            }
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("")
      );

      if (iteration >= altText.length) {
        clearInterval(intervalRef.current);
      }
      iteration += 1 / 2; // Speed of resolve
    }, 30);
  };

  const resetText = () => {
    setIsHovered(false);
    clearInterval(intervalRef.current);
    setDisplay(text);
  };

  return (
    <TitleWrapper onMouseEnter={startScramble} onMouseLeave={resetText}>
      <StyledText className={isHovered ? "alt-mode" : ""}>
        {display}
      </StyledText>
    </TitleWrapper>
  );
};

// --- MAIN COMPONENT ---

const Product = ({ img, title, altTitle, url, index }) => {
  const itemRef = useRef(null);
  const [clipData, setClipData] = useState({ normal: 'inset(0 0 0 0)', ascii: 'inset(0 100% 0 0)' });
  const [asciiArt, setAsciiArt] = useState("");

  // Generate unique ASCII art for this specific product using index as seed
  useEffect(() => {
    setAsciiArt(generateAsciiArt(350, 600, index * 50));
  }, [index]);

  useEffect(() => {
    const updateClipping = () => {
      if (!itemRef.current) return;

      const rect = itemRef.current.getBoundingClientRect();
      const leftSideWidth = window.innerWidth * 0.55; // Keep this logic to trigger the swap
      
      // Logic variables
      const scannerX = leftSideWidth;
      const scannerWidth = 0; // Treated as a thin line now
      
      const cardLeft = rect.left;
      const cardWidth = rect.width;
      
      // Calculate intersection relative to the card
      // If card is crossing the "invisible line"
      const relativeX = scannerX - cardLeft;
      
      // Calculate percentages
      let percentage = (relativeX / cardWidth) * 100;

      // Clamp values
      if (percentage < 0) percentage = 0;
      if (percentage > 100) percentage = 100;

      // Apply Insets
      // Normal Image: reveal from right
      // Ascii Image: reveal from left
      setClipData({
        normal: `inset(0 0 0 ${percentage}%)`,
        ascii: `inset(0 ${100 - percentage}% 0 0)`
      });
    };

    const interval = setInterval(updateClipping, 10);
    return () => clearInterval(interval);
  }, []);

  const handleClick = () => {
    window.open(url, "_blank");
  };

  return (
    <Item
      ref={itemRef}
      initial={{ filter: "grayscale(100%)" }}
      whileInView={{ filter: "grayscale(0%)" }}
      transition={{ duration: 0.5 }}
      viewport={{ once: false, amount: "all" }}
    >
      <ImageWrapper onClick={handleClick}>
        <NormalImage src={img} alt={title} $clipPath={clipData.normal} />
        <AsciiOverlay $clipPath={clipData.ascii}>{asciiArt}</AsciiOverlay>
      </ImageWrapper>
      
      <ScrambleText text={title} altText={altTitle} />
    </Item>
  );
};

const Shop = () => {
  gsap.registerPlugin(ScrollTrigger);
  const ref = useRef(null);
  const horizontalRef = useRef(null);

  useLayoutEffect(() => {
    let element = ref.current;
    let scrollingElement = horizontalRef.current;
    let pinWrapWidth = scrollingElement.offsetWidth;
    let t1 = gsap.timeline();

    setTimeout(() => {
      t1.to(element, {
        scrollTrigger: {
          trigger: element,
          start: "top top",
          end: `${pinWrapWidth} bottom`,
          scroller: ".App", // Ensure this class exists in your main App wrapper
          scrub: 1,
          pin: true,
        },
        height: `${scrollingElement.scrollWidth}px`,
        ease: "none",
      });

      t1.to(scrollingElement, {
        scrollTrigger: {
          trigger: scrollingElement,
          start: "top top",
          end: `${pinWrapWidth} bottom`,
          scroller: ".App",
          scrub: 1,
        },
        x: -pinWrapWidth,
        ease: "none",
      });
      ScrollTrigger.refresh();
    }, 1000);

    return () => {
      t1.kill();
      ScrollTrigger.kill();
    };
  }, []);

  return (
    <Section ref={ref} id="shop">
      <MainTitle data-scroll data-scroll-speed="-1">
        New Collection
      </MainTitle>
      
      {/* Invisible Scanner Logic Marker */}
      <Scanner />
      
      <Left>
        <p>
          The brand new collection is currently being developed in USA. We
          create our products using best quality material.
          <br /> <br />
          Click on any item to view details on our partner stores.
        </p>
      </Left>
      
      <Right data-scroll ref={horizontalRef}>
        {images.map((img, index) => (
          <Product 
            key={index} 
            index={index} 
            img={img} 
            title={titles[index]} 
            altTitle={altTitles[index]}
            url={productLinks[index]}
          />
        ))}
      </Right>
    </Section>
  );
};

export default Shop;