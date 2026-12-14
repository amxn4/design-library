'use client';
import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, animate } from 'motion/react';

export const items = [
  {
    id: 1,
    url: 'https://cdn.21st.dev/assets/mirror/3f/3fd2855af27f5a614a42f072c367598836018c32dd4da60cea82ee527a6fa6ad.jpg',
    title: 'Misty Mountain Majesty',
  },
  {
    id: 2,
    url: 'https://cdn.21st.dev/assets/mirror/5d/5dc1d3cc433df50f9556ffcf22ee123726923e30d166f339977bc6e093227120.jpg',
    title: 'Winter Wonderland',
  },
  {
    id: 3,
    url: 'https://cdn.21st.dev/assets/mirror/e7/e7d1913dd56ba7542864ed6a08892c000114a8e7d4fe2683247ae257a8576275.jpg',
    title: 'Autumn Mountain Retreat',
  },
  {
    id: 4,
    url: 'https://cdn.21st.dev/assets/mirror/ac/ac7bb5e5bd4057317aeb9f820f6f9d2ed1fd93e3fe7658c70acaedb709dec252.jpg',
    title: 'Tranquil Lake Reflection',
  },
  {
    id: 5,
    url: 'https://cdn.21st.dev/assets/mirror/cf/cf7bf6552de99d976ddfc5602f8840501e2b926ec9fd68836d13bb48a6fd69c0.jpg',
    title: 'Misty Mountain Peaks',
  },
  {
    id: 6,
    url: 'https://cdn.21st.dev/assets/mirror/22/22c3141de931e5e1107578558d513d30b2be83d87af92e5e1e3236dda3149f3b.jpg',
    title: 'Golden Hour Glow',
  },
  {
    id: 7,
    url: 'https://cdn.21st.dev/assets/mirror/b7/b772b58927e58eb0ab8d63e5027f46c84d8af1c16780606fd766b633e9aa8e62.jpg',
    title: 'Snowy Mountain Highway',
  },
  {
    id: 8,
    url: 'https://cdn.21st.dev/assets/mirror/34/3430fc17d7079b9cf12b5359f08dadaff20aa7e8a1486eecf57c113b13d04fd6.jpg',
    title: 'Foggy Mountain Forest',
  },
];

export function FramerAutoplayCarousel({ duration = 2000 }) {
  const [index, setIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);

  useEffect(() => {
    if (containerRef.current) {
      const containerWidth = containerRef.current.offsetWidth || 1;
      const targetX = -index * containerWidth;

      animate(x, targetX, {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      });
    }
  }, [index]);

  // you can remove autoplay logic
  useEffect(() => {
    if (!isHovered) {
      const interval = setInterval(() => {
        setIndex((current) => (current + 1) % items.length);
      }, duration);

      return () => clearInterval(interval);
    }
  }, [isHovered, duration]);

  return (
    <div className='w-full lg:p-10 sm:p-4 p-2 max-w-4xl mx-auto'>
      <div className='flex flex-col gap-3'>
        <div
          className='relative overflow-hidden rounded-lg'
          ref={containerRef}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <motion.div className='flex' style={{ x }}>
            {items.map((item) => (
              <div key={item.id} className='shrink-0 w-full h-[500px]'>
                <img
                  src={item.url}
                  alt={item.title}
                  className='w-full h-full object-cover rounded-lg select-none pointer-events-none'
                  draggable={false}
                />
              </div>
            ))}
          </motion.div>

          {/* Navigation Buttons */}
          <motion.button
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            className={`absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-transform z-10
              ${
                index === 0
                  ? 'opacity-40 cursor-not-allowed bg-gray-300'
                  : 'bg-white hover:scale-110 hover:opacity-100 opacity-70'
              }`}
          >
            <svg
              className='w-6 h-6'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M15 19l-7-7 7-7'
              />
            </svg>
          </motion.button>

          <motion.button
            disabled={index === items.length - 1}
            onClick={() => setIndex((i) => Math.min(items.length - 1, i + 1))}
            className={`absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-transform z-10
              ${
                index === items.length - 1
                  ? 'opacity-40 cursor-not-allowed bg-gray-300'
                  : 'bg-white hover:scale-110 hover:opacity-100 opacity-70'
              }`}
          >
            <svg
              className='w-6 h-6'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M9 5l7 7-7 7'
              />
            </svg>
          </motion.button>

          {/* Progress Indicator */}
          <div className='absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 p-2 bg-white/20 rounded-xl border border-white/30'>
            {items.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${
                  i === index ? 'w-8 bg-white' : 'w-2 bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
