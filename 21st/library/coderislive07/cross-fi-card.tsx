"use client" 

import * as React from "react"

import { useState, useEffect, useRef } from 'react';
import { CreditCard, Percent, Globe, CreditCardIcon as CardIcon, Apple, Chrome, Settings } from 'lucide-react';

// FeatureCard Component Interface
interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  comingSoon?: boolean;
}

// CryptoCard Component Interface
interface CryptoCardProps {
  dimensions: {
    width: number;
    height: number;
  };
  mousePosition: {
    x: number;
    y: number;
  };
}

// FeatureCard Component
const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, comingSoon }) => {
  return (
    <div className="bg-black/50 backdrop-blur-lg border border-[#1a3c64] rounded-3xl p-7 flex items-center space-x-5 relative hover:border-[#00d4ff]/50 transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,212,255,0.2)]">
      <div className="flex-shrink-0">
        {icon}
      </div>
      <p className="text-white text-lg" style={{ fontFamily: "'Exo 2', sans-serif" }}>{title}</p>
      {comingSoon && (
        <span className="absolute right-4 bottom-4 text-xs text-gray-400 bg-gray-800/50 px-2 py-1 rounded-md">
          COMING SOON
        </span>
      )}
    </div>
  );
};

// CryptoCard Component
const CryptoCard: React.FC<CryptoCardProps> = ({ dimensions, mousePosition }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  // Calculate movement transforms with enhanced rotation
  const calcMovement = (x: number, y: number) => {
    const { width, height } = dimensions;
    
    // Calculate rotation and movement based on mouse position
    const moveX = ((y - height / 2) / height) * 40; // Increased to 40 degrees rotation
    const moveY = ((x - width / 2) / width) * 40; // Increased to 40 degrees rotation
    const moveZ = Math.min(Math.abs(moveX) + Math.abs(moveY), 20) / 5; // Subtle Z rotation
    
    return { x: moveX, y: moveY, z: moveZ };
  };

  const { x, y, z } = calcMovement(mousePosition.x, mousePosition.y);

  return (
    <div 
      ref={cardRef}
      className="relative transition-transform hover:scale-105"
      style={{
        transform: `rotateX(${x}deg) rotateY(${y}deg) rotateZ(${z}deg)`,
        transition: 'transform 0.1s ease-out',
        transformStyle: 'preserve-3d',
        width: '340px',
        height: '510px',
      }}
    >
      {/* Card with enhanced design */}
      <div 
        className="absolute w-full h-full rounded-3xl overflow-hidden shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, #001225 0%, #003366 100%)',
          boxShadow: '0 25px 50px -12px rgba(0, 212, 255, 0.4)',
        }}
      >
        {/* Enhanced blue gradient overlay */}
        <div 
          className="absolute inset-0" 
          style={{
            background: 'linear-gradient(315deg, transparent 40%, rgba(0, 212, 255, 0.5) 100%)',
          }}
        />
        
        {/* Card holographic effect */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(45deg, transparent 40%, rgba(255, 255, 255, 0.1) 45%, rgba(255, 255, 255, 0.2) 50%, rgba(255, 255, 255, 0.1) 55%, transparent 60%)',
            backgroundSize: '200% 200%',
            animation: 'holographicShift 5s ease infinite',
          }}
        />
        
        {/* Card X logo with enhanced glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="relative w-48 h-48">
            <div 
              className="absolute w-full h-full"
              style={{
                background: 'linear-gradient(135deg, #00d4ff 0%, #0066cc 100%)',
                clipPath: 'polygon(40% 0%, 60% 0%, 100% 40%, 100% 60%, 60% 100%, 40% 100%, 0% 60%, 0% 40%)',
                transform: 'rotate(45deg)',
                opacity: 0.8,
                filter: 'blur(5px)',
                boxShadow: '0 0 30px rgba(0, 212, 255, 0.8)',
              }}
            />
          </div>
        </div>
        
        {/* Logo in top left with enhanced design */}
        <div className="absolute top-8 left-8 flex items-center">
          <div className="text-white text-sm font-bold">
            <div className="flex items-center gap-3">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L17 7L12 12L17 17L12 22L7 17L12 12L7 7L12 2Z" fill="white" />
              </svg>
              <div className="flex flex-col">
                <span className="text-base text-white/90">CROSS</span>
                <span className="text-base text-white/90">FINANCE</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Enhanced chip with metallic effect */}
        <div className="absolute left-8 top-36">
          <div className="w-16 h-12 bg-gradient-to-br from-gray-300 via-gray-400 to-gray-200 rounded-md opacity-90" 
               style={{
                 boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                 background: 'linear-gradient(135deg, #d4d4d4 0%, #a0a0a0 50%, #d4d4d4 100%)',
               }}/>
        </div>

        {/* Card number placeholder */}
        <div className="absolute bottom-32 left-0 w-full px-8">
          <div className="text-white/70 tracking-wider text-lg">
            CARDHOLDER NAME
          </div>
        </div>
      </div>
    </div>
  );
};

// Main CrossFiCard Component
const CrossFiCard: React.FC = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const cardContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!cardContainerRef.current) return;
      
      const rect = cardContainerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      setMousePosition({ x, y });
    };

    const handleResize = () => {
      if (cardContainerRef.current) {
        setDimensions({
          width: cardContainerRef.current.offsetWidth,
          height: cardContainerRef.current.offsetHeight
        });
      }
    };

    handleResize();

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div 
      className="min-h-screen bg-black flex flex-col items-center justify-center relative overflow-hidden px-6 py-16"
      ref={containerRef}
      style={{
        background: 'linear-gradient(180deg, #000000 0%, #0c162a 100%)',
      }}
    >
      {/* Enhanced blue glow background */}
      <div 
        className="absolute w-[900px] h-[900px] rounded-full opacity-20"
        style={{
          background: 'radial-gradient(circle, rgba(0,212,255,0.9) 0%, rgba(0,58,161,0.5) 40%, transparent 70%)',
          filter: 'blur(60px)',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />
      
      <h1 className="text-6xl md:text-8xl font-bold text-white tracking-widest mb-10 font-mono relative"
        style={{
          textShadow: '0 0 15px rgba(0, 212, 255, 0.7)',
          fontFamily: "'Space Mono', monospace",
          letterSpacing: '0.15em'
        }}>
        CROSSFI CARD
      </h1>
      
      <p className="text-center text-white/90 max-w-3xl px-4 mb-20 text-lg md:text-xl"
         style={{ fontFamily: "'Exo 2', sans-serif", letterSpacing: '0.05em' }}>
        Order a free non custodial on chain card and use cryptocurrency directly from 
        the MetaMask wallet, bypassing any third parties, the need for prepaid deposits, 
        and replenishment of third-party wallets. Use XFI all over the world without hidden fees.
      </p>
      
      <div className="w-full max-w-6xl px-6 flex flex-col md:flex-row items-stretch justify-between gap-16">
        {/* Left column of feature cards */}
        <div className="flex flex-col space-y-9 w-full md:w-[28%] z-10">
          <FeatureCard 
            icon={<CreditCard className="text-[#00d4ff]" size={40} />}
            title="Spend crypto instantly with CrossFi Card"
          />
          
          <FeatureCard 
            icon={
              <div className="relative flex items-center justify-center">
                <span className="text-[#00d4ff] text-3xl font-bold">2%</span>
              </div>
            }
            title="2% to all transactions without other commissions"
          />
          
          <FeatureCard 
            icon={<Globe className="text-[#00d4ff]" size={40} />}
            title="90+ countries* are available to order CrossFi card"
          />
        </div>
        
        {/* Center card - takes more vertical space */}
        <div 
          ref={cardContainerRef}
          className="w-full md:w-[44%] flex justify-center items-center py-0"
          style={{
            perspective: '3000px',
            height: '510px', // Match the exact height of the three stacked cards
          }}
        >
          <CryptoCard dimensions={dimensions} mousePosition={mousePosition} />
        </div>
        
        {/* Right column of feature cards */}
        <div className="flex flex-col space-y-9 w-full md:w-[28%] z-10">
          <FeatureCard 
            icon={<Settings className="text-[#00d4ff]" size={40} />}
            title="Free account maintenance"
          />
          
          <FeatureCard 
            icon={<CardIcon className="text-[#00d4ff]" size={40} />}
            title="Withdraw crypto from your CrossFi card"
          />
          
          <FeatureCard 
            icon={
              <div className="flex space-x-2">
                <Apple className="text-[#00d4ff]" size={36} />
                <Chrome className="text-[#00d4ff]" size={36} />
              </div>
            }
            title="Connect with Apple Pay and Google Pay"
            comingSoon={true}
          />
        </div>
      </div>
      
      {/* Add custom CSS for holographic animation */}
      <style>
        {`
          @keyframes holographicShift {
            0% {
              background-position: 0% 0%;
            }
            50% {
              background-position: 100% 100%;
            }
            100% {
              background-position: 0% 0%;
            }
          }
        `}
      </style>
      
      {/* Google Fonts import */}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Exo+2:wght@400;700&display=swap" />
    </div>
  );
};

export default CrossFiCard;