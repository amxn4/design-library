"use client" 

import * as React from "react"
import { useState } from 'react';

const DayNightToggle = ({ onChange, defaultChecked = false, id = "day-night-toggle" }) => {
  const [isChecked, setIsChecked] = useState(defaultChecked);
  
  const handleToggleChange = (e) => {
    setIsChecked(e.target.checked);
    if (onChange) {
      onChange(e.target.checked);
    }
  };

  return (
    <div className="flex items-center">
      <label className="relative inline-block w-[90px] h-[40px] border border-gray-600 rounded-[22px]">
        <input 
          type="checkbox" 
          id={id}
          className="opacity-0 w-0 h-0"
          checked={isChecked}
          onChange={handleToggleChange}
        />
        <span className="absolute inset-0 bg-black rounded-[20px] transition-all duration-400 overflow-hidden z-10">
          {/* Moon holes */}
          <div className={`absolute transition-all duration-1000 ${isChecked ? 'translate-x-[52px] opacity-0' : ''}`}>
            <div className="absolute bg-gray-500 h-[5px] w-[5px] top-[26px] left-[20px] rounded-full"></div>
            <div className="absolute bg-gray-500 h-[10px] w-[10px] top-[16px] left-[7px] rounded-full"></div>
            <div className="absolute bg-gray-500 h-[4px] w-[4px] top-[12px] left-[21px] rounded-full"></div>
          </div>
          
          {/* Black clouds */}
          <div className={`absolute left-[6px] top-0 bottom-0 w-[20px] transition-all duration-1000 -translate-x-[55px] ${isChecked ? 'translate-x-[32px] opacity-60' : 'opacity-0'}`}>
            <div className="absolute w-[20px] h-[20px] bg-gray-600 rounded-full top-[1px] right-[3px] animate-cloudMove"></div>
            <div className="absolute w-[20px] h-[20px] bg-gray-600 rounded-full top-[15px] left-[9px] animate-cloudMove"></div>
            <div className="absolute w-[20px] h-[20px] bg-gray-600 rounded-full top-[20px] left-[27px] animate-cloudMove"></div>
          </div>
          
          {/* White clouds */}
          <div className={`absolute left-[6px] top-0 bottom-0 w-[20px] transition-all duration-1000 -translate-x-[55px] z-[1] ${isChecked ? 'translate-x-[32px] opacity-100' : ''}`}>
            <div className="absolute w-[21px] h-[21px] bg-white rounded-full top-0 right-[14px] animate-cloudMove"></div>
            <div className="absolute w-[25px] h-[25px] bg-white rounded-full top-[14px] right-[6px] animate-cloudMove"></div>
            <div className="absolute w-[23px] h-[23px] bg-white rounded-full top-[28px] left-[4px] animate-cloudMove"></div>
            <div className="absolute w-[20px] h-[20px] bg-white rounded-full top-[26px] left-[20px] animate-cloudMove"></div>
            <div className="absolute w-[20px] h-[20px] bg-white rounded-full top-[30px] left-[30px] animate-cloudMove"></div>
            <div className="absolute w-[20px] h-[20px] bg-white rounded-full top-[27px] left-[46px] animate-cloudMove"></div>
            <div className="absolute w-[20px] h-[20px] bg-white rounded-full top-[31px] left-[58px] animate-cloudMove"></div>
          </div>
          
          {/* Stars */}
          <div className={`absolute right-[6px] top-0 bottom-0 transition-all duration-1000 ${isChecked ? '-translate-y-[32px] opacity-0' : ''}`}>
            <svg className="absolute top-[5px] right-[29px] w-[20px] fill-white animate-starTwinkle delay-300" viewBox="0 0 20 20">
              <path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"></path>
            </svg>
            <svg className="absolute top-[18px] right-[9px] w-[15px] fill-white animate-starTwinkle" viewBox="0 0 20 20">
              <path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"></path>
            </svg>
            <svg className="absolute top-[5px] right-[15px] w-[10px] fill-white animate-starTwinkle delay-600" viewBox="0 0 20 20">
              <path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"></path>
            </svg>
            <svg className="absolute top-[26px] right-[28px] w-[12px] fill-white animate-starTwinkle delay-900" viewBox="0 0 20 20">
              <path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"></path>
            </svg>
            <svg className="absolute top-[2px] right-[50px] w-[8px] fill-white animate-starTwinkle delay-1200" viewBox="0 0 20 20">
              <path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"></path>
            </svg>
          </div>
          
          {/* Toggle circle */}
          <span className={`absolute h-[30px] w-[30px] left-[4px] bottom-[5px] bg-white rounded-full transition-all duration-1000 ${isChecked ? 'translate-x-[52px] bg-orange-400' : ''}`}></span>
        </span>
      </label>
      <style jsx>{`
        @keyframes cloudMove {
          0% { transform: translateX(-32px); }
          40% { transform: translateX(-36px); }
          80% { transform: translateX(-28px); }
          100% { transform: translateX(-32px); }
        }
        
        @keyframes starTwinkle {
          0% { transform: scale(1); }
          40% { transform: scale(1.2); }
          80% { transform: scale(0.8); }
          100% { transform: scale(1); }
        }
        
        .animate-cloudMove {
          animation: cloudMove 6s infinite;
        }
        
        .animate-starTwinkle {
          animation: starTwinkle 2s infinite;
        }
        
        .delay-300 {
          animation-delay: 0.3s;
        }
        
        .delay-600 {
          animation-delay: 0.6s;
        }
        
        .delay-900 {
          animation-delay: 0.9s;
        }
        
        .delay-1200 {
          animation-delay: 1.2s;
        }
      `}</style>
    </div>
  );
};

export { DayNightToggle }