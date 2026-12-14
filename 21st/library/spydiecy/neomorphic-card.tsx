"use client"

import * as React from "react"
import { useState, useEffect } from "react"

// Define types for component props
export interface NeomorphicCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string
  description?: string
  icon?: React.ReactNode
  variant?: "cyber" | "neural" | "quantum" | "plasma" | "hologram"
  glowIntensity?: "soft" | "medium" | "intense"
  interactive?: boolean
  ctaText?: string
  onCtaClick?: () => void
}

// Card variants with futuristic design
const variants = {
  cyber: {
    bg: "bg-gray-900",
    border: "border-cyan-400",
    glowColor: "#22d3ee",
    textPrimary: "text-cyan-300",
    textSecondary: "text-cyan-100",
    buttonBg: "bg-cyan-900",
    buttonBorder: "border-cyan-500",
    buttonText: "text-cyan-300",
    buttonHover: "hover:bg-cyan-800",
    particleBg: "bg-cyan-400"
  },
  neural: {
    bg: "bg-black",
    border: "border-purple-500",
    glowColor: "#a855f7",
    textPrimary: "text-purple-300",
    textSecondary: "text-purple-100",
    buttonBg: "bg-purple-900",
    buttonBorder: "border-purple-500",
    buttonText: "text-purple-300",
    buttonHover: "hover:bg-purple-800",
    particleBg: "bg-purple-400"
  },
  quantum: {
    bg: "bg-gray-950",
    border: "border-emerald-400",
    glowColor: "#34d399",
    textPrimary: "text-emerald-300",
    textSecondary: "text-emerald-100",
    buttonBg: "bg-emerald-900",
    buttonBorder: "border-emerald-500",
    buttonText: "text-emerald-300",
    buttonHover: "hover:bg-emerald-800",
    particleBg: "bg-emerald-400"
  },
  plasma: {
    bg: "bg-gray-900",
    border: "border-pink-400",
    glowColor: "#f472b6",
    textPrimary: "text-pink-300",
    textSecondary: "text-pink-100",
    buttonBg: "bg-pink-900",
    buttonBorder: "border-pink-500",
    buttonText: "text-pink-300",
    buttonHover: "hover:bg-pink-800",
    particleBg: "bg-pink-400"
  },
  hologram: {
    bg: "bg-transparent backdrop-blur-md",
    border: "border-blue-300",
    glowColor: "#93c5fd",
    textPrimary: "text-blue-300",
    textSecondary: "text-blue-100",
    buttonBg: "bg-blue-900",
    buttonBorder: "border-blue-500",
    buttonText: "text-blue-300",
    buttonHover: "hover:bg-blue-800",
    particleBg: "bg-blue-400"
  }
}

// Glow intensity variants
const glowVariants = {
  soft: 0.2,
  medium: 0.3,
  intense: 0.5
}

// Define the component
export const NeomorphicCard = ({
  title = "Feature Title",
  description = "This is a sample description for the feature that explains its benefits and functionality.",
  icon = null,
  className = "",
  variant = "cyber",
  glowIntensity = "medium",
  interactive = true,
  ctaText = "Explore",
  onCtaClick,
  ...props
}: NeomorphicCardProps) => {
  const [isHovered, setIsHovered] = useState(false)
  const [isActive, setIsActive] = useState(false)
  const [glowPosition, setGlowPosition] = useState({ x: 0, y: 0 })
  const [isLoaded, setIsLoaded] = useState(false)
  const [particles, setParticles] = useState<Array<{
    size: number
    x: number
    y: number
    duration: number
    delay: number
  }>>([])
  
  const variantStyles = variants[variant] || variants.cyber
  const glowOpacityValue = glowVariants[glowIntensity] || glowVariants.medium
  
  // Simulate loading animation and generate particles
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(true)
    }, 300)
    
    // Generate random particles for background effect
    const newParticles = Array.from({ length: 10 }, () => ({
      size: Math.floor(Math.random() * 3) + 1,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: Math.floor(Math.random() * 15) + 5,
      delay: Math.random() * 5
    }))
    setParticles(newParticles)
    
    return () => clearTimeout(timer)
  }, [])
  
  // Handle mouse move for interactive glow effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive) return
    
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    setGlowPosition({ x, y })
  }

  return (
    <div 
      className={`relative overflow-hidden rounded-xl border p-6 transition-all duration-500 ease-out ${variantStyles.bg} ${variantStyles.border} shadow-lg hover:shadow-2xl ${className} ${
        isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false)
        setIsActive(false)
      }}
      onMouseMove={handleMouseMove}
      onClick={() => setIsActive(!isActive)}
      style={{
        boxShadow: isHovered ? `0 0 30px -5px ${variantStyles.glowColor}` : ''
      }}
      {...props}
    >
      {/* Dynamic Glow Effect */}
      <div 
        className="absolute pointer-events-none z-0 h-40 w-40 rounded-full blur-xl transition-all duration-300 ease-in-out"
        style={{
          background: `radial-gradient(circle, ${variantStyles.glowColor} 0%, rgba(0,0,0,0) 70%)`,
          left: `${glowPosition.x - 80}px`,
          top: `${glowPosition.y - 80}px`,
          opacity: isHovered ? glowOpacityValue : 0,
          transform: `scale(${isHovered ? 1.5 : 1})`
        }}
      />
      
      {/* Ambient Background Particles */}
      <div className="absolute inset-0 overflow-hidden">
        {particles.map((particle, i) => (
          <div 
            key={i}
            className={`absolute rounded-full ${variantStyles.particleBg} opacity-60`}
            style={{
              height: `${particle.size}px`,
              width: `${particle.size}px`,
              top: `${particle.y}%`,
              left: `${particle.x}%`,
              animation: `float ${particle.duration}s ease-in-out infinite`,
              animationDelay: `${particle.delay}s`
            }}
          />
        ))}
      </div>
      
      {/* Animated Border Glow */}
      <div 
        className={`absolute inset-0 rounded-xl transition-opacity duration-500 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
        style={{ 
          border: `2px solid ${variantStyles.glowColor}`,
          boxShadow: `inset 0 0 15px ${variantStyles.glowColor}` 
        }}
      />
      
      {/* Circuit Board Pattern Background (subtle) */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 h-full w-full" style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}/>
        <div className="absolute top-0 left-0 h-full w-full" style={{
          backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}/>
      </div>
      
      {/* Content container */}
      <div className="relative z-10">
        {/* Icon with glow */}
        {icon && (
          <div 
            className="mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-gray-800 shadow-lg transition-all duration-300"
            style={{ 
              boxShadow: isHovered ? `0 0 15px ${variantStyles.glowColor}` : '' 
            }}
          >
            <div className={variantStyles.textPrimary}>
              {icon}
            </div>
          </div>
        )}
        
        {/* Title with animated underline and glow */}
        <div className="mb-3 overflow-hidden">
          <h3 className={`text-xl font-bold tracking-wide ${variantStyles.textPrimary}`}>{title}</h3>
          <div 
            className={`h-0.5 transition-all duration-300 ease-in-out ${isHovered ? 'w-full' : 'w-12'}`}
            style={{ 
              backgroundColor: variantStyles.glowColor,
              boxShadow: isHovered ? `0 0 10px ${variantStyles.glowColor}` : 'none' 
            }}
          />
        </div>
        
        {/* Description with animated opacity */}
        <p className={`mt-3 leading-relaxed transition-opacity duration-300 ${variantStyles.textSecondary} ${isHovered ? 'opacity-100' : 'opacity-80'}`}>
          {description}
        </p>
        
        {/* Interactive button that appears on hover */}
        <div className={`mt-6 transition-all duration-300 ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
          <button 
            className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded border transition-all duration-200 ${variantStyles.buttonBg} ${variantStyles.buttonText} ${variantStyles.buttonBorder} ${variantStyles.buttonHover}`}
            style={{ 
              boxShadow: `0 0 10px -5px ${variantStyles.glowColor}` 
            }}
            onClick={onCtaClick}
          >
            {ctaText}
          </button>
        </div>
      </div>
      
      {/* Custom animation keyframes */}
      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-20px) translateX(10px);
          }
        }
      `}</style>
    </div>
  )
}

// Demo components for showcasing the NeomorphicCard
import { RocketIcon, BrainIcon, AtomIcon, FlameIcon, HologramIcon } from "lucide-react"

// Basic demo with default variant
export const NeomorphicCardDemo = () => {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <NeomorphicCard 
        title="Cyber Security" 
        description="Advanced protection system with AI-powered threat detection and real-time response capabilities."
        icon={<RocketIcon size={24} />}
        variant="cyber"
        ctaText="Learn More"
      />
      <NeomorphicCard 
        title="Neural Interface" 
        description="Direct brain-computer connection for seamless control of digital environments and enhanced cognition."
        icon={<BrainIcon size={24} />}
        variant="neural"
        ctaText="Discover"
      />
      <NeomorphicCard 
        title="Quantum Computing" 
        description="Harnessing quantum mechanics to solve complex problems exponentially faster than traditional computers."
        icon={<AtomIcon size={24} />}
        variant="quantum"
        ctaText="Explore"
      />
    </div>
  )
}

// Demo showcasing all variants
export const NeomorphicCardVariants = () => {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <NeomorphicCard 
        title="Plasma Engine" 
        description="Revolutionary propulsion system that converts plasma energy into thrust with unprecedented efficiency."
        icon={<FlameIcon size={24} />}
        variant="plasma"
        glowIntensity="intense"
      />
      <NeomorphicCard 
        title="Holographic Display" 
        description="True 3D projection technology that creates interactive floating displays without special glasses."
        icon={<HologramIcon size={24} />}
        variant="hologram"
        glowIntensity="intense"
      />
    </div>
  )
}