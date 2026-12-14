import React, { useState } from 'react';
import { Linkedin, Twitter, Mail } from 'lucide-react';
import { motion } from 'framer-motion';

const TeamMember = ({ name, role, image, bio, social, index }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onMouseMove={handleMouseMove}
      className="relative group"
    >
      <motion.div
        whileHover={{ y: -8 }}
        transition={{ duration: 0.3 }}
        className="relative overflow-hidden rounded-lg bg-white border border-gray-200 shadow-sm hover:shadow-xl transition-shadow duration-300"
      >
        <div className="aspect-square overflow-hidden bg-gray-100">
          <motion.img
            src={image}
            alt={name}
            className="w-full h-full object-cover grayscale"
            animate={{ scale: isHovered ? 1.1 : 1 }}
            transition={{ duration: 0.6 }}
          />
        </div>
        
        <div className="p-4 md:p-5">
          <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-1">{name}</h3>
          <p className="text-xs md:text-sm font-medium text-gray-600 mb-2">{role}</p>
          <p className="text-xs md:text-sm text-gray-500 leading-relaxed line-clamp-2">
            {bio}
          </p>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
            transition={{ duration: 0.3 }}
            className="flex gap-2 mt-3"
          >
            {social.linkedin && (
              <a
                href={social.linkedin}
                className="p-1.5 md:p-2 rounded-md bg-gray-100 text-gray-700 hover:bg-black hover:text-white transition-colors duration-200"
                onClick={(e) => e.stopPropagation()}
              >
                <Linkedin size={14} className="md:w-4 md:h-4" />
              </a>
            )}
            {social.twitter && (
              <a
                href={social.twitter}
                className="p-1.5 md:p-2 rounded-md bg-gray-100 text-gray-700 hover:bg-black hover:text-white transition-colors duration-200"
                onClick={(e) => e.stopPropagation()}
              >
                <Twitter size={14} className="md:w-4 md:h-4" />
              </a>
            )}
            {social.email && (
              <a
                href={`mailto:${social.email}`}
                className="p-1.5 md:p-2 rounded-md bg-gray-100 text-gray-700 hover:bg-black hover:text-white transition-colors duration-200"
                onClick={(e) => e.stopPropagation()}
              >
                <Mail size={14} className="md:w-4 md:h-4" />
              </a>
            )}
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ 
          opacity: isHovered ? 1 : 0,
          scale: isHovered ? 1 : 0.8,
          x: mousePosition.x + 15,
          y: mousePosition.y + 15
        }}
        transition={{ duration: 0.2 }}
        className="absolute pointer-events-none z-50 whitespace-nowrap"
        style={{
          left: 0,
          top: 0
        }}
      >
        <div className="bg-black text-white px-3 py-2 rounded-md shadow-lg text-sm font-medium">
          More about {name}
        </div>
      </motion.div>
    </motion.div>
  );
};

const OrthogonalGrid = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgb(229, 231, 235)" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
    </div>
  );
};

export default function TeamMembersGrid() {
  const teamMembers = [
    {
      name: "Sarah Chen",
      role: "Chief Executive Officer",
      image: "https://cdn.21st.dev/assets/mirror/39/39e8c6cd2fe041c2a5fd9c3189972f57069e41fc5cc0d381ab706c10b5b1d920.jpg",
      bio: "Visionary leader with 15+ years in tech. Passionate about building innovative products that make a difference.",
      social: {
        linkedin: "#",
        twitter: "#",
        email: "sarah@company.com"
      }
    },
    {
      name: "Marcus Rodriguez",
      role: "Chief Technology Officer",
      image: "https://cdn.21st.dev/assets/mirror/c3/c3a2e0a0ac9779463f6d56f8c982afdc23788b36225820e979dca0733e558566.jpg",
      bio: "Full-stack architect and AI enthusiast. Loves solving complex technical challenges at scale.",
      social: {
        linkedin: "#",
        twitter: "#",
        email: "marcus@company.com"
      }
    },
    {
      name: "Emma Thompson",
      role: "Head of Design",
      image: "https://cdn.21st.dev/assets/mirror/91/91acc418672087045a6d62d1e2145286c03fe43adbe85f7ae521c5e57dd840c5.jpg",
      bio: "Award-winning designer focused on creating delightful user experiences that blend form and function.",
      social: {
        linkedin: "#",
        email: "emma@company.com"
      }
    },
    {
      name: "David Park",
      role: "VP of Engineering",
      image: "https://cdn.21st.dev/assets/mirror/dc/dca42c428cb4231ea23820add3854ed6f00cb428ce5ee88cf47f1035d20ff897.jpg",
      bio: "Engineering leader who thrives on mentorship and building high-performing teams.",
      social: {
        linkedin: "#",
        twitter: "#",
        email: "david@company.com"
      }
    },
    {
      name: "Aisha Patel",
      role: "Head of Product",
      image: "https://cdn.21st.dev/assets/mirror/20/200fe9b6925ad10b2b238acdea463a024911ae79651775ee4a602fb7ad5c1e7c.jpg",
      bio: "Product strategist with a keen eye for market trends and user needs. Data-driven decision maker.",
      social: {
        linkedin: "#",
        email: "aisha@company.com"
      }
    },
    {
      name: "James Wilson",
      role: "Chief Marketing Officer",
      image: "https://cdn.21st.dev/assets/mirror/d4/d4949e8c0d08532b85b2c3fb85875f65854a558d2c80aedcbbd1137540b1f612.jpg",
      bio: "Growth hacker and brand builder. Expert in creating compelling narratives that resonate.",
      social: {
        linkedin: "#",
        twitter: "#",
        email: "james@company.com"
      }
    },
    {
      name: "Lisa Martinez",
      role: "Chief Financial Officer",
      image: "https://cdn.21st.dev/assets/mirror/a6/a6de41ea4cf884559bff39baadec5850b9eb4dfdf2e2033206da8ae8d124a3ee.jpg",
      bio: "Financial strategist with expertise in scaling businesses and optimizing operational efficiency.",
      social: {
        linkedin: "#",
        email: "lisa@company.com"
      }
    },
    {
      name: "Ryan Kumar",
      role: "Head of Sales",
      image: "https://cdn.21st.dev/assets/mirror/a7/a716696355d900af35076c9d134d92e3b2b58d1799658be2759c24377e734065.jpg",
      bio: "Results-driven sales leader committed to building lasting client relationships and driving growth.",
      social: {
        linkedin: "#",
        twitter: "#",
        email: "ryan@company.com"
      }
    },
    {
      name: "Nina Foster",
      role: "VP of Operations",
      image: "https://cdn.21st.dev/assets/mirror/6d/6db4d335bb29004fa4f2229a4fbc810d389a595a86517bb7d45252e2b3f74754.jpg",
      bio: "Operations expert focused on streamlining processes and building scalable systems.",
      social: {
        linkedin: "#",
        email: "nina@company.com"
      }
    }
  ];

  return (
    <div className="min-h-screen bg-white relative">
      <OrthogonalGrid />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-6xl font-bold text-black mb-4">Meet Our Team</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Talented individuals united by a passion for innovation and excellence
          </p>
        </motion.div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 max-w-6xl mx-auto">
          {teamMembers.slice(0, 9).map((member, index) => (
            <TeamMember key={index} {...member} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
