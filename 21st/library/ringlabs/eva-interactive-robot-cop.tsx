"use client" 

import * as React from "react"

import { useState, useEffect, useRef } from 'react';

function MetallicRobot() {
  const viewPortRef = useRef<HTMLDivElement>(null);
  const scannerThingRef = useRef<HTMLDivElement>(null);
  const scannerOriginRef = useRef<HTMLDivElement>(null);
  const eyeRefs = useRef<HTMLDivElement[]>([]);
  const [isMouseInside, setIsMouseInside] = useState(false);

  // Get the bounding rectangle of the viewport and scanner origin
  const getCoordinates = () => {
    if (!viewPortRef.current || !scannerOriginRef.current) return null;
    
    const viewPortRect = viewPortRef.current.getBoundingClientRect();
    const scannerOriginRect = scannerOriginRef.current.getBoundingClientRect();
    
    return {
      viewPortCenterX: viewPortRect.left + viewPortRect.width / 2,
      viewPortCenterY: viewPortRect.top + viewPortRect.height / 2,
      // Get the exact center point of the scanner origin for better accuracy
      scannerOriginX: scannerOriginRect.left + scannerOriginRect.width / 2,
      scannerOriginY: scannerOriginRect.top + scannerOriginRect.height / 2
    };
  };

  // Calculate angle between scanner origin and mouse cursor
  const calculateAngle = (mouseX: number, mouseY: number) => {
    const coordinates = getCoordinates();
    if (!coordinates) return 0;
    
    const { scannerOriginX, scannerOriginY } = coordinates;
    const deltaX = mouseX - scannerOriginX;
    const deltaY = mouseY - scannerOriginY;
    
    // Calculate the angle in radians, then convert to degrees
    let angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
    
    // No need to adjust by -90 degrees since we want the beam to point directly at the cursor
    
    // Normalize angle to [-180, 180] range
    if (angle < -180) angle += 360;
    if (angle > 180) angle -= 360;
    
    return angle;
  };

  useEffect(() => {
    const viewPort = viewPortRef.current;
    const scannerThing = scannerThingRef.current;
    
    if (!viewPort || !scannerThing) return;

    // Mouse enter event
    const handleMouseEnter = () => {
      setIsMouseInside(true);
      if (scannerThing) {
        scannerThing.style.animation = 'none'; // Disable default animation
      }
    };

    // Mouse leave event
    const handleMouseLeave = () => {
      setIsMouseInside(false);
      if (scannerThing) {
        scannerThing.style.animation = 'glow 1.8s cubic-bezier(0.86, 0, 0.07, 1) infinite';
      }
    };

    // Mouse move event
    const handleMouseMove = (event: MouseEvent) => {
      if (isMouseInside && scannerThing) {
        const angle = calculateAngle(event.clientX, event.clientY);
        // Adjust the transform to ensure the scanner points directly at the cursor
        scannerThing.style.transform = `rotate(${angle}deg)`;
      }
    };

    viewPort.addEventListener('mouseenter', handleMouseEnter);
    viewPort.addEventListener('mouseleave', handleMouseLeave);
    viewPort.addEventListener('mousemove', handleMouseMove);

    return () => {
      viewPort.removeEventListener('mouseenter', handleMouseEnter);
      viewPort.removeEventListener('mouseleave', handleMouseLeave);
      viewPort.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isMouseInside]);

  return (
    <div className="loader">
      <div className="modelViewPort" ref={viewPortRef}>
        <div className="eva">
          <div className="head">
            <div className="eyeChamber">
              <div 
                className={`eye ${isMouseInside ? 'intruder' : ''}`}
                ref={el => el && (eyeRefs.current[0] = el)}
              ></div>
              <div 
                className={`eye ${isMouseInside ? 'intruder' : ''}`}
                ref={el => el && (eyeRefs.current[1] = el)}
              ></div>
            </div>
          </div>
          <div className="body">
            <div className="hand"></div>
            <div className="hand"></div>
            <div 
              className={`scannerThing ${isMouseInside ? 'intruder' : ''}`}
              ref={scannerThingRef}
            ></div>
            <div 
              className={`scannerOrigin ${isMouseInside ? 'intruder' : ''}`}
              ref={scannerOriginRef}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export  {MetallicRobot}