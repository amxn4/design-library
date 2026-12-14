import { useState, useEffect } from 'react';
import { ChevronDown, Music, Star, Coffee, Camera, Palette, Sparkles } from 'lucide-react';

// Main accordion component
export default function CreativeAccordion() {
  // State for mouse position to create dynamic lighting effect
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  
  // Track which sections are open
  const [openSections, setOpenSections] = useState({});
  
  // Generate random positions for floating elements
  const [floatingElements, setFloatingElements] = useState([]);
  
  useEffect(() => {
    // Set initial window size
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight
    });
    
    // Update mouse position for light effect
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    
    // Handle window resize
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };
    
    // Create floating elements
    const elements = [];
    for (let i = 0; i < 15; i++) {
      elements.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 8 + 4,
        duration: Math.random() * 20 + 10,
        delay: Math.random() * 5
      });
    }
    setFloatingElements(elements);
    
    // Add event listeners
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);
    
    // Clean up
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Define sections with content
  const accordionSections = [
    {
      title: "Melodic Dreamscape",
      icon: <Music />,
      content: "Discover the enchanting world of melodies and rhythms. From classical compositions to modern beats, music has the power to move our souls and transport us to different emotional landscapes.",
      color: "from-purple-500/70 to-indigo-600/70"
    },
    {
      title: "Cosmic Inspiration",
      icon: <Star />,
      content: "Explore innovative concepts that push the boundaries of imagination. These groundbreaking ideas challenge conventional thinking and open new possibilities for creative expression.",
      color: "from-blue-500/70 to-cyan-400/70"
    },
    {
      title: "Aromatic Musings",
      icon: <Coffee />,
      content: "Take a moment to pause and reflect. Sometimes the best inspirations come during moments of calm relaxation. Brew a cup of your favorite blend and let your mind wander.",
      color: "from-amber-500/70 to-orange-400/70"
    },
    {
      title: "Visual Odyssey",
      icon: <Camera />,
      content: "Immerse yourself in captivating imagery and visual storytelling. Photography, film, and digital art capture moments and emotions in ways words sometimes cannot express.",
      color: "from-emerald-500/70 to-green-400/70"
    },
    {
      title: "Creative Alchemy",
      icon: <Palette />,
      content: "Understand the journey from concept to creation. Every masterpiece begins with a single thought, followed by dedication, experimentation, and refinement.",
      color: "from-rose-500/70 to-pink-400/70"
    }
  ];

  // Toggle section open/close
  const toggleSection = (index) => {
    setOpenSections(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  return (
    <div className="relative w-full max-w-md mx-auto p-8 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900 to-blue-900 opacity-80"></div>
      
      {/* Floating elements */}
      {floatingElements.map((element) => (
        <div
          key={element.id}
          className="absolute rounded-full bg-white opacity-30"
          style={{
            left: `${element.x}%`,
            top: `${element.y}%`,
            width: `${element.size}px`,
            height: `${element.size}px`,
            animation: `float ${element.duration}s infinite ease-in-out ${element.delay}s`
          }}
        />
      ))}
      
      {/* Light effect based on mouse position */}
      <div 
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          background: `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(255,255,255,0.8) 0%, transparent 20%)`,
        }}
      />
      
      {/* Content container with glassmorphism */}
      <div className="relative backdrop-blur-md bg-white/20 p-6 rounded-xl border border-white/30 shadow-xl z-10">
        <h2 className="text-2xl font-bold text-center mb-6 text-white flex items-center justify-center gap-2">
          <Sparkles className="text-yellow-300" />
          <span>Inspirational Realms</span>
          <Sparkles className="text-yellow-300" />
        </h2>
        
        <div className="space-y-4">
          {accordionSections.map((section, index) => (
            <div 
              key={index} 
              className="overflow-hidden transition-all duration-500"
            >
              {/* Header */}
              <button
                onClick={() => toggleSection(index)}
                className={`w-full p-4 flex items-center justify-between text-white backdrop-blur-md bg-gradient-to-r ${section.color} 
                  rounded-xl border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300
                  ${openSections[index] ? "shadow-inner" : "hover:translate-y-[-2px]"}`}
              >
                <div className="flex items-center space-x-3">
                  <div className="text-white bg-white/20 p-2 rounded-lg">
                    {section.icon}
                  </div>
                  <span className="font-medium">{section.title}</span>
                </div>
                <ChevronDown 
                  className={`transform transition-transform duration-500 ${openSections[index] ? 'rotate-180' : ''}`} 
                />
              </button>
              
              {/* Content */}
              <div 
                className={`backdrop-blur-md bg-white overflow-hidden transition-all duration-500 ease-in-out border-l border-r border-b border-white/50
                  ${openSections[index] 
                    ? 'max-h-48 p-5 rounded-b-xl shadow-inner' 
                    : 'max-h-0 border-opacity-0'
                  }`}
              >
                <p className="text-gray-800">{section.content}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 text-center text-sm text-white/80">
          Tap a realm to explore its essence
        </div>
      </div>
      
      {/* CSS animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-20px) rotate(10deg);
          }
        }
      `}</style>
    </div>
  );
}