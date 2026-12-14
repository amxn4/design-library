"use client" 
import * as React from "react"

import { ButtonHTMLAttributes, useState } from 'react';

interface GlowingGradientButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

function GlowingGradientButton({ 
  children, 
  className = '',
  ...props 
}: GlowingGradientButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <button
      className={`relative px-6 py-3.5 rounded-lg text-xl text-white cursor-pointer ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...props}
    >
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 via-purple-900 to-pink-500 rounded-lg" />
      
      {/* Dark inner layer that gets partially transparent on hover */}
      <div 
        className={`absolute inset-0.5 bg-gray-900 rounded-md transition-opacity duration-500 ${
          isHovered ? 'opacity-70' : 'opacity-100'
        }`} 
      />
      
      {/* Blurred glow effect that appears on hover */}
      <div 
        className={`absolute inset-0 bg-gradient-to-r from-emerald-400 via-purple-900 to-pink-500 rounded-lg blur-xl transition-opacity duration-500 ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`} 
      />
      
      {/* Text content with z-index to appear above backgrounds */}
      <span className="relative z-10">{children}</span>
    </button>
  );
}
export { GlowingGradientButton }