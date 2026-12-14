"use client";

import React, { useEffect, useRef } from "react";

export interface ShaderGradientWebGLProps {
  /**
   * @title Component Preset (Best 4 In-Built Presets)
   * @description Select one of the 4 curated In-Built Component presets: preset1 (Default), preset2 (Cross Section), preset3 (Radial), preset4 (Lo-Fi)
   * @section Component Presets
   * @default "preset1"
   */
  preset?: 'preset1' | 'preset2' | 'preset3' | 'preset4';
  /**
   * @title Paused
   * @description Freeze animation playback at the current frame
   * @section Motion & Playback
   * @default false
   */
  paused?: boolean;
  /**
   * @title Palette Color 1
   * @description Palette Color 1 (Palette)
   * @section Palette
   * @control color
   * @default "#0a081c"
   */
  color1?: string;
  /**
   * @title Palette Color 2
   * @description Palette Color 2 (Palette)
   * @section Palette
   * @control color
   * @default "#4438ca"
   */
  color2?: string;
  /**
   * @title Palette Color 3
   * @description Palette Color 3 (Palette)
   * @section Palette
   * @control color
   * @default "#ec4899"
   */
  color3?: string;
  /**
   * @title Palette Color 4
   * @description Palette Color 4 (Palette)
   * @section Palette
   * @control color
   * @default "#ff8a4c"
   */
  color4?: string;
  /**
   * @title Palette Color 5
   * @description Palette Color 5 (Palette)
   * @section Palette
   * @control color
   * @default "#fff1d6"
   */
  color5?: string;
  /**
   * @title Arc Phase Seed
   * @description Arc Phase Seed (Atmospheric Arc Palette)
   * @section Atmospheric Arc Palette
   * @min 0
   * @max 1000
   * @step 1
   * @default 418
   */
  seed?: number;
  /**
   * @title Breath Velocity
   * @description Breath Velocity (Atmospheric Arc Palette)
   * @section Atmospheric Arc Palette
   * @min 0
   * @max 2
   * @step 0.01
   * @default 0.48
   */
  speed?: number;
  /**
   * @title Horizon Tilt Angle
   * @description Horizon Tilt Angle (Sweeping Arc Optics 4.0)
   * @section Sweeping Arc Optics 4.0
   * @min -90
   * @max 90
   * @step 1
   * @default -18
   */
  bandAngle?: number;
  /**
   * @title S-Curve Arch Bend
   * @description S-Curve Arch Bend (Sweeping Arc Optics 4.0)
   * @section Sweeping Arc Optics 4.0
   * @min 0
   * @max 2
   * @step 0.05
   * @default 0.95
   */
  fluteCurve?: number;
  /**
   * @title Atmospheric Haze Spread
   * @description Atmospheric Haze Spread (Sweeping Arc Optics 4.0)
   * @section Sweeping Arc Optics 4.0
   * @min 0.3
   * @max 2
   * @step 0.02
   * @default 0.78
   */
  lensSpacingX?: number;
  /**
   * @title Secondary Silk Whisper
   * @description Secondary Silk Whisper (Sweeping Arc Optics 4.0)
   * @section Sweeping Arc Optics 4.0
   * @min 0
   * @max 1.5
   * @step 0.02
   * @default 0.88
   */
  lensRadius?: number;
  /**
   * @title Horizon Prism Split
   * @description Horizon Prism Split (Sweeping Arc Optics 4.0)
   * @section Sweeping Arc Optics 4.0
   * @min 0
   * @max 1
   * @step 0.01
   * @default 0.45
   */
  dispersionStrength?: number;
  /**
   * @title Crest Specular Bloom
   * @description Crest Specular Bloom (Sweeping Arc Optics 4.0)
   * @section Sweeping Arc Optics 4.0
   * @min 0
   * @max 2
   * @step 0.05
   * @default 1.15
   */
  causticRim?: number;
  /**
   * @title colorCount (Active Palette Stops)
   * @description colorCount (Active Palette Stops) (1 · Radial Horizon & Atmospheric Limb Props)
   * @section 1 · Radial Horizon & Atmospheric Limb Props
   * @min 1
   * @max 7
   * @step 1
   * @default 5
   */
  colorCount?: number;
  /**
   * @title colorBack (Zenith Space Backdrop)
   * @description colorBack (Zenith Space Backdrop) (1 · Radial Horizon & Atmospheric Limb Props)
   * @section 1 · Radial Horizon & Atmospheric Limb Props
   * @control color
   * @default "#000000"
   */
  colorBack?: string;
  /**
   * @title archFrequency (Horizon Wave Frequency)
   * @description archFrequency (Horizon Wave Frequency) (1 · Radial Horizon & Atmospheric Limb Props)
   * @section 1 · Radial Horizon & Atmospheric Limb Props
   * @min 0.4
   * @max 6
   * @step 0.05
   * @default 2
   */
  waveFreq?: number;
  /**
   * @title archAmplitude (Secondary Limb Undulation)
   * @description archAmplitude (Secondary Limb Undulation) (1 · Radial Horizon & Atmospheric Limb Props)
   * @section 1 · Radial Horizon & Atmospheric Limb Props
   * @min 0.1
   * @max 3
   * @step 0.02
   * @default 1
   */
  waveAmplitude?: number;
  /**
   * @title limbHarmonics (Atmospheric Ripples)
   * @description limbHarmonics (Atmospheric Ripples) (1 · Radial Horizon & Atmospheric Limb Props)
   * @section 1 · Radial Horizon & Atmospheric Limb Props
   * @min 0
   * @max 3
   * @step 0.05
   * @default 1
   */
  pleatHarmonics?: number;
  /**
   * @title falloffSharpness (Limb Falloff Steepness)
   * @description falloffSharpness (Limb Falloff Steepness) (1 · Radial Horizon & Atmospheric Limb Props)
   * @section 1 · Radial Horizon & Atmospheric Limb Props
   * @min 0.3
   * @max 3
   * @step 0.05
   * @default 1
   */
  ridgeSharpness?: number;
  /**
   * @title distortion (Horizon Atmospheric Warp)
   * @description distortion (Horizon Atmospheric Warp) (1 · Radial Horizon & Atmospheric Limb Props)
   * @section 1 · Radial Horizon & Atmospheric Limb Props
   * @min 0.05
   * @max 2
   * @step 0.02
   * @default 0.5
   */
  turbAmp?: number;
  /**
   * @title swirl (Orbital Limb Twist)
   * @description swirl (Orbital Limb Twist) (1 · Radial Horizon & Atmospheric Limb Props)
   * @section 1 · Radial Horizon & Atmospheric Limb Props
   * @min 0
   * @max 4
   * @step 0.05
   * @default 0
   */
  warp?: number;
  /**
   * @title radiusSpan (Atmospheric Core Thickness)
   * @description radiusSpan (Atmospheric Core Thickness) (1 · Radial Horizon & Atmospheric Limb Props)
   * @section 1 · Radial Horizon & Atmospheric Limb Props
   * @min 0.2
   * @max 2.5
   * @step 0.02
   * @default 1
   */
  bevelWidth?: number;
  /**
   * @title crestGlow (Sunset Crest Specular)
   * @description crestGlow (Sunset Crest Specular) (1 · Radial Horizon & Atmospheric Limb Props)
   * @section 1 · Radial Horizon & Atmospheric Limb Props
   * @min 0
   * @max 2
   * @step 0.02
   * @default 1
   */
  silkSheen?: number;
  /**
   * @title dispersion (Limb Refraction Split)
   * @description dispersion (Limb Refraction Split) (1 · Radial Horizon & Atmospheric Limb Props)
   * @section 1 · Radial Horizon & Atmospheric Limb Props
   * @min 0
   * @max 1.5
   * @step 0.02
   * @default 0
   */
  dispersion?: number;
  /**
   * @title elevationContours (Atmospheric Iso-Rings)
   * @description elevationContours (Atmospheric Iso-Rings) (1 · Radial Horizon & Atmospheric Limb Props)
   * @section 1 · Radial Horizon & Atmospheric Limb Props
   * @default false
   */
  edges?: boolean;
  /**
   * @title Grain (Subtle Tactile Texture)
   * @description Grain (Subtle Tactile Texture) (1 · Radial Horizon & Atmospheric Limb Props)
   * @section 1 · Radial Horizon & Atmospheric Limb Props
   * @default true
   */
  grainEnabled?: boolean;
  /**
   * @title Grain Amount (Fine Grain Mix)
   * @description Grain Amount (Fine Grain Mix) (1 · Radial Horizon & Atmospheric Limb Props)
   * @section 1 · Radial Horizon & Atmospheric Limb Props
   * @min 0
   * @max 1
   * @step 0.01
   * @default 0.28
   */
  grainAmount?: number;
  /**
   * @title scale (Overall Zoom Level)
   * @description scale (Overall Zoom Level) (2 · Common Transform & Time Props)
   * @section 2 · Common Transform & Time Props
   * @min 0.25
   * @max 3
   * @step 0.02
   * @default 1
   */
  scale?: number;
  /**
   * @title rotation (Canvas Rotation °)
   * @description rotation (Canvas Rotation °) (2 · Common Transform & Time Props)
   * @section 2 · Common Transform & Time Props
   * @min 0
   * @max 360
   * @step 1
   * @default 0
   */
  rotation?: number;
  /**
   * @title angle (Flow Incidence Angle °)
   * @description angle (Flow Incidence Angle °) (2 · Common Transform & Time Props)
   * @section 2 · Common Transform & Time Props
   * @min -180
   * @max 180
   * @step 1
   * @default 0
   */
  waveAngle?: number;
  /**
   * @title offsetX (Horizontal Center Shift)
   * @description offsetX (Horizontal Center Shift) (2 · Common Transform & Time Props)
   * @section 2 · Common Transform & Time Props
   * @min -1
   * @max 1
   * @step 0.01
   * @default 0
   */
  offsetX?: number;
  /**
   * @title offsetY (Vertical Center Shift)
   * @description offsetY (Vertical Center Shift) (2 · Common Transform & Time Props)
   * @section 2 · Common Transform & Time Props
   * @min -1
   * @max 1
   * @step 0.01
   * @default 0
   */
  offsetY?: number;
  /**
   * @title originY (Horizon / Focal Bias Y)
   * @description originY (Horizon / Focal Bias Y) (2 · Common Transform & Time Props)
   * @section 2 · Common Transform & Time Props
   * @min -0.8
   * @max 0.8
   * @step 0.02
   * @default 0
   */
  distBias?: number;
  /**
   * @title originX (Focal Center Bias X)
   * @description originX (Focal Center Bias X) (2 · Common Transform & Time Props)
   * @section 2 · Common Transform & Time Props
   * @min -0.8
   * @max 0.8
   * @step 0.02
   * @default 0
   */
  centerBiasX?: number;
  /**
   * @title aspectRatio (Anamorphic Stretch X/Y)
   * @description aspectRatio (Anamorphic Stretch X/Y) (2 · Common Transform & Time Props)
   * @section 2 · Common Transform & Time Props
   * @min 0.4
   * @max 2.2
   * @step 0.02
   * @default 1
   */
  aspectStretch?: number;
  /**
   * @title density (Spatial Packing Density)
   * @description density (Spatial Packing Density) (3 · Wave, Shear & Envelope Shaping)
   * @section 3 · Wave, Shear & Envelope Shaping
   * @min 0.2
   * @max 4
   * @step 0.01
   * @default 1.6
   */
  density?: number;
  /**
   * @title waveX (Longitudinal Frequency X)
   * @description waveX (Longitudinal Frequency X) (3 · Wave, Shear & Envelope Shaping)
   * @section 3 · Wave, Shear & Envelope Shaping
   * @min 0.2
   * @max 5
   * @step 0.05
   * @default 1
   */
  waveFreqX?: number;
  /**
   * @title waveY (Transverse Frequency Y)
   * @description waveY (Transverse Frequency Y) (3 · Wave, Shear & Envelope Shaping)
   * @section 3 · Wave, Shear & Envelope Shaping
   * @min 0.2
   * @max 5
   * @step 0.05
   * @default 1
   */
  waveFreqY?: number;
  /**
   * @title angle1 (Primary Perspective Skew)
   * @description angle1 (Primary Perspective Skew) (3 · Wave, Shear & Envelope Shaping)
   * @section 3 · Wave, Shear & Envelope Shaping
   * @min -1
   * @max 1
   * @step 0.01
   * @default 0
   */
  angle1?: number;
  /**
   * @title angle2 (Secondary Transverse Skew)
   * @description angle2 (Secondary Transverse Skew) (3 · Wave, Shear & Envelope Shaping)
   * @section 3 · Wave, Shear & Envelope Shaping
   * @min -1
   * @max 1
   * @step 0.01
   * @default 0
   */
  angle2?: number;
  /**
   * @title length (Envelope Span & Reach)
   * @description length (Envelope Span & Reach) (3 · Wave, Shear & Envelope Shaping)
   * @section 3 · Wave, Shear & Envelope Shaping
   * @min 0.1
   * @max 3
   * @step 0.01
   * @default 1.1
   */
  length?: number;
  /**
   * @title blur (Optical Softness & Diffusion)
   * @description blur (Optical Softness & Diffusion) (3 · Wave, Shear & Envelope Shaping)
   * @section 3 · Wave, Shear & Envelope Shaping
   * @min 0
   * @max 1
   * @step 0.01
   * @default 0
   */
  blur?: number;
  /**
   * @title fadeIn (Leading Envelope Taper)
   * @description fadeIn (Leading Envelope Taper) (3 · Wave, Shear & Envelope Shaping)
   * @section 3 · Wave, Shear & Envelope Shaping
   * @min 0
   * @max 1
   * @step 0.01
   * @default 1
   */
  fadeIn?: number;
  /**
   * @title fadeOut (Trailing Falloff Roll)
   * @description fadeOut (Trailing Falloff Roll) (3 · Wave, Shear & Envelope Shaping)
   * @section 3 · Wave, Shear & Envelope Shaping
   * @min 0
   * @max 1
   * @step 0.01
   * @default 0.3
   */
  fadeOut?: number;
  /**
   * @title gradient (Backdrop Color Blend)
   * @description gradient (Backdrop Color Blend) (3 · Wave, Shear & Envelope Shaping)
   * @section 3 · Wave, Shear & Envelope Shaping
   * @min 0
   * @max 1
   * @step 0.01
   * @default 0
   */
  gradient?: number;
  /**
   * @title noiseScale (Turbulence Spatial Frequency)
   * @description noiseScale (Turbulence Spatial Frequency) (4 · Fractal Octaves & 3D Relief)
   * @section 4 · Fractal Octaves & 3D Relief
   * @min 0.2
   * @max 4
   * @step 0.05
   * @default 1
   */
  turbFreq?: number;
  /**
   * @title noiseIterations (Fractal Harmonic Octaves)
   * @description noiseIterations (Fractal Harmonic Octaves) (4 · Fractal Octaves & 3D Relief)
   * @section 4 · Fractal Octaves & 3D Relief
   * @min 1
   * @max 8
   * @step 1
   * @default 4
   */
  turbIter?: number;
  /**
   * @title shadows (Obsidian Valley Trench Depth)
   * @description shadows (Obsidian Valley Trench Depth) (4 · Fractal Octaves & 3D Relief)
   * @section 4 · Fractal Octaves & 3D Relief
   * @min 0
   * @max 1.5
   * @step 0.02
   * @default 0
   */
  valleyDepth?: number;
  /**
   * @title innerGlow (Subsurface Core Radiance)
   * @description innerGlow (Subsurface Core Radiance) (4 · Fractal Octaves & 3D Relief)
   * @section 4 · Fractal Octaves & 3D Relief
   * @min 0
   * @max 2
   * @step 0.02
   * @default 0
   */
  innerGlow?: number;
  /**
   * @title mousePush (Interactive Cursor Force)
   * @description mousePush (Interactive Cursor Force) (5 · Cursor Physics & Oklab Grade)
   * @section 5 · Cursor Physics & Oklab Grade
   * @min 0
   * @max 2
   * @step 0.05
   * @default 0.5
   */
  mousePush?: number;
  /**
   * @title mouseRadius (Interactive Cursor Radius)
   * @description mouseRadius (Interactive Cursor Radius) (5 · Cursor Physics & Oklab Grade)
   * @section 5 · Cursor Physics & Oklab Grade
   * @min 0.1
   * @max 1.5
   * @step 0.05
   * @default 0.5
   */
  mouseRadius?: number;
  /**
   * @title contrast (Native Oklab Contrast)
   * @description contrast (Native Oklab Contrast) (5 · Cursor Physics & Oklab Grade)
   * @section 5 · Cursor Physics & Oklab Grade
   * @min 0.5
   * @max 2
   * @step 0.02
   * @default 1
   */
  contrast?: number;
  /**
   * @title saturation (Native Chroma Saturation)
   * @description saturation (Native Chroma Saturation) (5 · Cursor Physics & Oklab Grade)
   * @section 5 · Cursor Physics & Oklab Grade
   * @min 0.2
   * @max 2.2
   * @step 0.02
   * @default 1
   */
  saturation?: number;
  /**
   * @title exposure (Native Luminous Exposure)
   * @description exposure (Native Luminous Exposure) (5 · Cursor Physics & Oklab Grade)
   * @section 5 · Cursor Physics & Oklab Grade
   * @min 0.4
   * @max 2
   * @step 0.02
   * @default 1
   */
  exposure?: number;
  /**
   * @title Enable juas.dev Studio Props
   * @description Enable juas.dev Studio Props (juas.dev · Master Switch)
   * @section juas.dev · Master Switch
   * @default false
   */
  juasEnabled?: boolean;
  /**
   * @title juas.dev · Time Velocity Multiplier
   * @description juas.dev · Time Velocity Multiplier (juas.dev · Camera & Time Rig)
   * @section juas.dev · Camera & Time Rig
   * @min 0
   * @max 3
   * @step 0.05
   * @default 1
   */
  juasTimeSpeed?: number;
  /**
   * @title juas.dev · Phase Scrub Offset
   * @description juas.dev · Phase Scrub Offset (juas.dev · Camera & Time Rig)
   * @section juas.dev · Camera & Time Rig
   * @min 0
   * @max 60
   * @step 0.25
   * @default 0
   */
  juasTimeOffset?: number;
  /**
   * @title juas.dev · Camera Lens Zoom
   * @description juas.dev · Camera Lens Zoom (juas.dev · Camera & Time Rig)
   * @section juas.dev · Camera & Time Rig
   * @min 0.35
   * @max 3
   * @step 0.02
   * @default 1
   */
  juasZoom?: number;
  /**
   * @title juas.dev · Canvas Rotation (°)
   * @description juas.dev · Canvas Rotation (°) (juas.dev · Camera & Time Rig)
   * @section juas.dev · Camera & Time Rig
   * @min -180
   * @max 180
   * @step 1
   * @default 0
   */
  juasRotate?: number;
  /**
   * @title juas.dev · Camera Pan X
   * @description juas.dev · Camera Pan X (juas.dev · Camera & Time Rig)
   * @section juas.dev · Camera & Time Rig
   * @min -1
   * @max 1
   * @step 0.02
   * @default 0
   */
  juasPanX?: number;
  /**
   * @title juas.dev · Camera Pan Y
   * @description juas.dev · Camera Pan Y (juas.dev · Camera & Time Rig)
   * @section juas.dev · Camera & Time Rig
   * @min -1
   * @max 1
   * @step 0.02
   * @default 0
   */
  juasPanY?: number;
  /**
   * @title juas.dev · Kaleidoscope Mirror Slices
   * @description juas.dev · Kaleidoscope Mirror Slices (juas.dev · Spatial Warp & Geometry)
   * @section juas.dev · Spatial Warp & Geometry
   * @min 0
   * @max 12
   * @step 1
   * @default 0
   */
  juasKaleido?: number;
  /**
   * @title juas.dev · Polar Tunnel Projection
   * @description juas.dev · Polar Tunnel Projection (juas.dev · Spatial Warp & Geometry)
   * @section juas.dev · Spatial Warp & Geometry
   * @min 0
   * @max 1
   * @step 0.02
   * @default 0
   */
  juasPolarWrap?: number;
  /**
   * @title juas.dev · Shockwave Ripple Depth
   * @description juas.dev · Shockwave Ripple Depth (juas.dev · Spatial Warp & Geometry)
   * @section juas.dev · Spatial Warp & Geometry
   * @min 0
   * @max 1
   * @step 0.02
   * @default 0
   */
  juasRippleAmp?: number;
  /**
   * @title juas.dev · Shockwave Ripple Frequency
   * @description juas.dev · Shockwave Ripple Frequency (juas.dev · Spatial Warp & Geometry)
   * @section juas.dev · Spatial Warp & Geometry
   * @min 1
   * @max 20
   * @step 0.25
   * @default 6
   */
  juasRippleFreq?: number;
  /**
   * @title juas.dev · Mosaic Pixelation Grid
   * @description juas.dev · Mosaic Pixelation Grid (juas.dev · Spatial Warp & Geometry)
   * @section juas.dev · Spatial Warp & Geometry
   * @min 0
   * @max 1
   * @step 0.02
   * @default 0
   */
  juasPixelate?: number;
  /**
   * @title juas.dev · Scanline Glitch Slice
   * @description juas.dev · Scanline Glitch Slice (juas.dev · Spatial Warp & Geometry)
   * @section juas.dev · Spatial Warp & Geometry
   * @min 0
   * @max 1
   * @step 0.02
   * @default 0
   */
  juasGlitch?: number;
  /**
   * @title juas.dev · Prism RGB Aberration
   * @description juas.dev · Prism RGB Aberration (juas.dev · Halftone, Grain & Lens FX)
   * @section juas.dev · Halftone, Grain & Lens FX
   * @min 0
   * @max 1.5
   * @step 0.02
   * @default 0.22
   */
  juasChromaSplit?: number;
  /**
   * @title juas.dev · Tactile Halftone Matrix
   * @description juas.dev · Tactile Halftone Matrix (juas.dev · Halftone, Grain & Lens FX)
   * @section juas.dev · Halftone, Grain & Lens FX
   * @min 0
   * @max 1
   * @step 0.02
   * @default 0
   */
  juasHalftone?: number;
  /**
   * @title juas.dev · Halftone Cell Pitch (px)
   * @description juas.dev · Halftone Cell Pitch (px) (juas.dev · Halftone, Grain & Lens FX)
   * @section juas.dev · Halftone, Grain & Lens FX
   * @min 2
   * @max 10
   * @step 0.25
   * @default 3.5
   */
  juasHalftonePitch?: number;
  /**
   * @title juas.dev · CRT Phosphor Scanlines
   * @description juas.dev · CRT Phosphor Scanlines (juas.dev · Halftone, Grain & Lens FX)
   * @section juas.dev · Halftone, Grain & Lens FX
   * @min 0
   * @max 1
   * @step 0.02
   * @default 0
   */
  juasScanlines?: number;
  /**
   * @title juas.dev · 35mm Silver Film Grain
   * @description juas.dev · 35mm Silver Film Grain (juas.dev · Halftone, Grain & Lens FX)
   * @section juas.dev · Halftone, Grain & Lens FX
   * @min 0
   * @max 1
   * @step 0.02
   * @default 0.14
   */
  juasGrain?: number;
  /**
   * @title juas.dev · Optical Lens Vignette
   * @description juas.dev · Optical Lens Vignette (juas.dev · Halftone, Grain & Lens FX)
   * @section juas.dev · Halftone, Grain & Lens FX
   * @min 0
   * @max 1.5
   * @step 0.02
   * @default 0.28
   */
  juasVignette?: number;
  /**
   * @title juas.dev · Anamorphic Highlight Bloom
   * @description juas.dev · Anamorphic Highlight Bloom (juas.dev · Color & Mastering Grade)
   * @section juas.dev · Color & Mastering Grade
   * @min 0
   * @max 1.5
   * @step 0.02
   * @default 0.25
   */
  juasBloom?: number;
  /**
   * @title juas.dev · Oklch Hue Shift (°)
   * @description juas.dev · Oklch Hue Shift (°) (juas.dev · Color & Mastering Grade)
   * @section juas.dev · Color & Mastering Grade
   * @min -180
   * @max 180
   * @step 1
   * @default 0
   */
  juasHueShift?: number;
  /**
   * @title juas.dev · Selective Chroma Vibrance
   * @description juas.dev · Selective Chroma Vibrance (juas.dev · Color & Mastering Grade)
   * @section juas.dev · Color & Mastering Grade
   * @min 0
   * @max 2.5
   * @step 0.02
   * @default 1.12
   */
  juasVibrance?: number;
  /**
   * @title juas.dev · Midtone Gamma Curve
   * @description juas.dev · Midtone Gamma Curve (juas.dev · Color & Mastering Grade)
   * @section juas.dev · Color & Mastering Grade
   * @min 0.4
   * @max 2.2
   * @step 0.02
   * @default 1
   */
  juasGamma?: number;
  /**
   * @title juas.dev · Tonal Posterize Steps
   * @description juas.dev · Tonal Posterize Steps (juas.dev · Color & Mastering Grade)
   * @section juas.dev · Color & Mastering Grade
   * @min 0
   * @max 32
   * @step 1
   * @default 0
   */
  juasPosterize?: number;
  className?: string;
  style?: React.CSSProperties;
}

const VERTEX_SHADER = `#version 300 es
precision highp float;
layout(location = 0) in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = "#version 300 es\nprecision highp float;\nprecision highp int;\n\nin vec2 v_uv;\nout vec4 fragColor;\n\nuniform vec2 u_resolution;\nuniform float u_time;\nuniform float u_deltaTime;\nuniform float u_pixelRatio;\nuniform vec4 u_mousePosition;\nuniform float u_mouseHover;\n\nuniform sampler2D u_push_buffer;\n\n// Shared Palette & Seed Uniforms\nuniform vec4 u_colors[8];\nuniform int u_colors_length;\nuniform float u_seed;\nuniform float u_speed;\n\n// Orbs / Rings & Louvre / Bands Uniforms\nuniform float u_ephemeralAmp;\nuniform float u_lensScale;\nuniform float u_edgeDisp;\nuniform float u_causticRim;\nuniform float u_orbHarmonics;\nuniform float u_ringSpacing;\nuniform float u_ringRadius;\nuniform float u_ringWarpStrength;\nuniform float u_ringDispersion;\nuniform float u_lensSpacingX;\nuniform float u_lensSpacingY;\nuniform float u_bandAngle;\nuniform float u_fluteCurve;\nuniform float u_lensRadius;\nuniform float u_dispersionStrength;\n\n// Aurora Ribbon / Gradient Wave Uniforms\nuniform float u_waveSpeed;\nuniform float u_waveFreqX;\nuniform float u_waveFreqY;\nuniform float u_waveAngle;\nuniform float u_waveAmplitude;\nuniform float u_pleatHarmonics;\nuniform float u_maskSoftness;\nuniform float u_blendAmount;\nuniform float u_silkSheen;\n\n// Pearl Foil / V2 Holo & Plasma Velvet / Liquid Gradient Uniforms\nuniform float u_scale;\nuniform float u_turbAmp;\nuniform float u_turbFreq;\nuniform float u_turbIter;\nuniform float u_warp;\nuniform float u_fringeFreq;\nuniform float u_iter;\nuniform float u_bandSpread;\nuniform float u_pearlSheen;\nuniform float u_noise;\nuniform float u_bumpStrength;\nuniform float u_ambient;\nuniform float u_saturation;\nuniform float u_exposure;\nuniform float u_contrast;\nuniform float u_waveFreq;\nuniform float u_distBias;\nuniform float u_jellify;\nuniform float u_loop;\nuniform float u_dispersion;\nuniform float u_ditherMode;\nuniform float u_dither;\nuniform float u_mousePush;\nuniform float u_mouseRadius;\nuniform float u_mouseStretch;\nuniform float u_mousePersist;\n\n// Extended Built-In Component Optical & Spatial Uniforms\nuniform float u_centerBiasX;\nuniform float u_aspectStretch;\nuniform float u_ridgeSharpness;\nuniform float u_valleyDepth;\nuniform float u_bevelWidth;\nuniform float u_innerGlow;\n\n// 14 Paper Shaders (shaders.paper.design) Structural & Panel Uniforms\nuniform float u_colorCount;\nuniform vec4 u_colorBack;\nuniform float u_density;\nuniform float u_angle1;\nuniform float u_angle2;\nuniform float u_length;\nuniform float u_edges;\nuniform float u_grainEnabled;\nuniform float u_grainAmount;\nuniform float u_blur;\nuniform float u_fadeIn;\nuniform float u_fadeOut;\nuniform float u_gradient;\nuniform float u_rotation;\nuniform float u_offsetX;\nuniform float u_offsetY;\n\n// 24 juas.dev Studio Optical & Post-FX Uniforms (OFF by default via u_juasEnabled)\nuniform float u_juasEnabled;\nuniform float u_juasTimeSpeed;\nuniform float u_juasTimeOffset;\nuniform float u_juasZoom;\nuniform float u_juasRotate;\nuniform float u_juasPanX;\nuniform float u_juasPanY;\nuniform float u_juasKaleido;\nuniform float u_juasPolarWrap;\nuniform float u_juasRippleAmp;\nuniform float u_juasRippleFreq;\nuniform float u_juasPixelate;\nuniform float u_juasGlitch;\nuniform float u_juasChromaSplit;\nuniform float u_juasHalftone;\nuniform float u_juasHalftonePitch;\nuniform float u_juasScanlines;\nuniform float u_juasGrain;\nuniform float u_juasVignette;\nuniform float u_juasBloom;\nuniform float u_juasHueShift;\nuniform float u_juasVibrance;\nuniform float u_juasGamma;\nuniform float u_juasPosterize;\n\n// Universal GPU Enter & Dual-Type Ending Transition Uniforms (0.0 = idle fast-path)\nuniform float u_transEnterHide;\nuniform float u_transEnterStyle;\nuniform float u_transExitProgress;\nuniform float u_transExitType;\nuniform float u_transExitStyle;\nuniform float u_transOrigin;\nuniform float u_transIntensity;\nuniform vec4  u_transBgColor;\n\nvec2 _sg_uv;\n#define v_uv _sg_uv\n#define main _sg_shaderMain\n\n\n\nconst float PI = 3.14159265359;\nconst float TAU = 6.28318530718;\nconst float GOLDEN_ANGLE = 2.39996322973;\n\nuvec3 pcg3d(uvec3 v) {\n    v = v * 1664525u + 1013904223u;\n    v.x += v.y * v.z;\n    v.y += v.z * v.x;\n    v.z += v.x * v.y;\n    v ^= v >> 16u;\n    v.x += v.y * v.z;\n    v.y += v.z * v.x;\n    v.z += v.x * v.y;\n    return v;\n}\n\nfloat gradientoraHash2D(vec2 p) {\n    uvec3 h = pcg3d(uvec3(uvec2(ivec2(floor(p)) + 32768), 19937u));\n    return float(h.x) / float(0xFFFFFFFFu);\n}\n\n/**\n * Gradientora 3D Shader Scattered RGB Micro-Dot Channel Evaluator\n * Evaluates a rotated 2D micro-dot lattice with angular cell scatter (scatter = 1.0)\n * and perceptual dot sizing pow(channel, 1.125) so pure blacks stay 0 and highlights stay 1.\n */\nfloat gradientoraDotChannel(vec2 fragCoord, float channelVal, float angle, float radius) {\n    float c = cos(angle);\n    float s = sin(angle);\n    vec2 lp = mat2(c, s, -s, c) * fragCoord / radius;\n    vec2 baseCell = round(lp);\n    float rad = pow(clamp(channelVal, 0.0, 1.0), 1.08) * radius;\n    float aa = radius * 0.86;\n    float res = 0.0;\n    for (int j = 0; j < 4; j++) {\n        vec2 offset = vec2(float(j & 1) - 0.5, float((j >> 1) & 1) - 0.5);\n        vec2 cellCenter = baseCell + offset;\n        float offAngle = gradientoraHash2D(cellCenter) * TAU;\n        vec2 jitter = vec2(cos(offAngle), sin(offAngle)) * 0.25;\n        vec2 pt = (cellCenter + jitter) * radius;\n        vec2 screenPt = mat2(c, -s, s, c) * pt;\n        float d = distance(fragCoord, screenPt);\n        res += clamp((rad - d) / aa, 0.0, 1.0);\n    }\n    return clamp(res, 0.0, 1.0);\n}\n\n/**\n * Gradientora Tactile Grain (\"Adds subtle texture so gradients feel richer and less flat.\")\n * Combines 3-angle scattered RGB micro-dots (15 deg R, 30 deg B, 45 deg G) with 1px triangular-PDF\n * micro-tooth, perceptual sqrt(grainAmount) blending, and dark-palette protection (luma < 0.12).\n */\nvec3 applyGradientoraGrain(vec3 col, vec2 fragCoord, float grainAmt) {\n    float amt = clamp(grainAmt, 0.0, 1.0);\n    if (amt <= 0.001) return col;\n    vec3 safeCol = clamp(col, 0.0, 1.0);\n    float luma = dot(safeCol, vec3(0.2126, 0.7152, 0.0722));\n\n    float dotRadius = 1.05;\n    vec3 dotCol = vec3(\n        gradientoraDotChannel(fragCoord, safeCol.r, 0.2617993878, dotRadius),\n        gradientoraDotChannel(fragCoord, safeCol.g, 0.7853981634, dotRadius),\n        gradientoraDotChannel(fragCoord, safeCol.b, 0.5235987756, dotRadius)\n    );\n\n    uvec3 h = pcg3d(uvec3(uvec2(fragCoord), uint(abs(u_seed) + 4099.0)));\n    float r1 = float(h.x) / float(0xFFFFFFFFu);\n    float r2 = float(h.y) / float(0xFFFFFFFFu);\n    float triFine = (r1 + r2) - 1.0;\n\n    float midtoneBell = 4.0 * luma * (1.0 - luma);\n    float curve = 0.025 * amt + 0.075 * amt * sqrt(amt);\n    float darkGuard = mix(0.38, 1.0, smoothstep(0.03, 0.16, luma));\n    float dotBlend = curve * darkGuard * (0.42 + 0.58 * midtoneBell);\n\n    vec3 grained = mix(safeCol, dotCol, dotBlend);\n    grained += triFine * (0.026 * amt * darkGuard * (0.35 + 0.65 * midtoneBell));\n    return clamp(grained, 0.0, 1.0);\n}\n\nvec3 seedRandom(float seedVal) {\n    uvec3 s = uvec3(\n        floatBitsToUint(seedVal),\n        floatBitsToUint(seedVal * 1.5 + 7.31),\n        floatBitsToUint(seedVal * 2.7 + 13.37)\n    );\n    s = pcg3d(s);\n    return vec3(s) / float(0xFFFFFFFFu);\n}\n\nvec3 toLinear(vec3 c) {\n    return pow(max(c, 0.0), vec3(2.2));\n}\n\nvec3 toSrgb(vec3 c) {\n    return pow(clamp(c, 0.0, 1.0), vec3(0.4545));\n}\n\nvec3 linearToOklab(vec3 c) {\n    float l = pow(max(0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b, 0.0), 1.0 / 3.0);\n    float m = pow(max(0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b, 0.0), 1.0 / 3.0);\n    float s = pow(max(0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b, 0.0), 1.0 / 3.0);\n    return vec3(\n        0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,\n        1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,\n        0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s\n    );\n}\n\nvec3 oklabToLinear(vec3 c) {\n    float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;\n    float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;\n    float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;\n    l = l * l * l;\n    m = m * m * m;\n    s = s * s * s;\n    return vec3(\n        +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,\n        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,\n        -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s\n    );\n}\n\nvec3 oklabToLch(vec3 lab) {\n    return vec3(lab.x, length(lab.yz), atan(lab.z, lab.y));\n}\n\nvec3 lchToOklab(vec3 lch) {\n    return vec3(lch.x, lch.y * cos(lch.z), lch.y * sin(lch.z));\n}\n\nvec3 mixOklch(vec3 lab0, vec3 lab1, float t) {\n    vec3 lch0 = oklabToLch(lab0);\n    vec3 lch1 = oklabToLch(lab1);\n\n    if (lch0.y < 0.05) lch0.z = lch1.z;\n    if (lch1.y < 0.05) lch1.z = lch0.z;\n\n    float dh = lch1.z - lch0.z;\n    if (dh > PI) dh -= TAU;\n    if (dh < -PI) dh += TAU;\n\n    return lchToOklab(vec3(\n        mix(lch0.x, lch1.x, t),\n        mix(lch0.y, lch1.y, t),\n        lch0.z + dh * t\n    ));\n}\n\nvec3 getColorStop(int idx) {\n    if (u_colors_length < 1) return vec3(0.0);\n    int activeLim = max(1, min(u_colors_length, int(round(max(u_colorCount, 1.0)))));\n    int safeIdx = clamp(idx, 0, activeLim - 1);\n    return u_colors[safeIdx].rgb;\n}\n\nvec3 paletteSmooth(float t, int count) {\n    int activeLim = max(1, min(count, int(round(max(u_colorCount, 1.0)))));\n    if (activeLim < 1) return vec3(0.0);\n    if (activeLim < 2) return getColorStop(0);\n    t = clamp(t, 0.0, 1.0) * float(activeLim - 1);\n    int idx = min(int(floor(t)), activeLim - 2);\n    float localT = fract(t);\n    localT = localT * localT * (3.0 - 2.0 * localT);\n    vec3 lab0 = linearToOklab(toLinear(getColorStop(idx)));\n    vec3 lab1 = linearToOklab(toLinear(getColorStop(idx + 1)));\n    vec3 mixedLin = oklabToLinear(mix(lab0, lab1, localT));\n    return mix(mix(getColorStop(idx), getColorStop(idx + 1), localT), toSrgb(mixedLin), 0.45);\n}\n\nvec3 paletteOklch(float t, int count) {\n    int activeLim = max(1, min(count, int(round(max(u_colorCount, 1.0)))));\n    if (activeLim < 1) return vec3(0.0);\n    if (activeLim < 2) return toLinear(getColorStop(0));\n\n    float segmentSize = 1.0 / float(activeLim - 1);\n    t = clamp(t, 0.0, 1.0);\n    int idx = min(int(floor(t / segmentSize)), activeLim - 2);\n    float localT = clamp((t - float(idx) * segmentSize) / segmentSize, 0.0, 1.0);\n    localT = localT * localT * (3.0 - 2.0 * localT);\n\n    vec3 lab0 = linearToOklab(toLinear(getColorStop(idx)));\n    vec3 lab1 = linearToOklab(toLinear(getColorStop(idx + 1)));\n\n    return clamp(oklabToLinear(mixOklch(lab0, lab1, localT)), 0.0, 1.0);\n}\n\nvec3 acesFilm(vec3 x) {\n    return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);\n}\n\nfloat coreGetTime(float baseTime) {\n    if (u_juasEnabled > 0.5) {\n        return baseTime * u_juasTimeSpeed + u_juasTimeOffset;\n    }\n    return baseTime;\n}\n\nvec2 applyCoreComponentDomainProps(vec2 p, float t, vec2 fragCoord) {\n    vec2 q = p;\n    if (u_juasEnabled > 0.5) {\n        if (u_juasPixelate > 0.01) {\n            float cell = mix(1.0, 40.0, u_juasPixelate);\n            vec2 pixCoord = floor(fragCoord / cell) * cell + 0.5 * cell;\n            q = (pixCoord * 2.0 - u_resolution) / u_resolution.y;\n        }\n        if (u_juasGlitch > 0.01) {\n            float slice = floor(q.y * 18.0 + t * 4.0);\n            float gShift = (fract(sin(slice * 91.7) * 43758.5) - 0.5) * u_juasGlitch * 0.28;\n            q.x += gShift * step(0.55, fract(sin(slice * 17.3 + t) * 193.1));\n        }\n        q -= vec2(u_juasPanX, u_juasPanY) * 0.85;\n        q /= max(u_juasZoom, 0.2);\n        float jr = radians(u_juasRotate);\n        float jc = cos(jr), js = sin(jr);\n        q = mat2(jc, -js, js, jc) * q;\n        if (u_juasKaleido >= 1.5) {\n            float slices = floor(u_juasKaleido);\n            float ka = atan(q.y, q.x);\n            float kr = length(q);\n            float seg = TAU / slices;\n            ka = mod(ka, seg);\n            ka = abs(ka - seg * 0.5);\n            q = vec2(cos(ka), sin(ka)) * kr;\n        }\n        if (u_juasPolarWrap > 0.01) {\n            vec2 polar = vec2(atan(q.y, q.x) / PI, length(q) - 0.65);\n            q = mix(q, polar, u_juasPolarWrap);\n        }\n        if (u_juasRippleAmp > 0.005) {\n            float rr = length(q);\n            q += (q / max(rr, 0.001)) * sin(rr * u_juasRippleFreq * 3.0 - t * 2.8) * u_juasRippleAmp * 0.14;\n        }\n    }\n\n    // Built-In Component Spatial Framing & Aspect Geometry + Paper Shaders Offset & Rotation\n    q -= vec2(u_centerBiasX * 0.45 + u_offsetX * 0.35, u_distBias * 0.45 - u_offsetY * 0.35);\n    q.x /= max(u_aspectStretch, 0.25);\n\n    // Interactive Cursor Lens\n    vec2 mPos = (u_mousePosition.xy * 2.0 - 1.0) * vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);\n    float mDist = length(q - mPos);\n    float mFalloff = exp(-mDist * mDist / max(u_mouseRadius * u_mouseRadius * 0.35, 0.015));\n    q -= (q - mPos) * mFalloff * (u_mousePush - 0.5) * 0.28 * u_mouseHover;\n\n    // Supplemental Built-In Component Wave, Flute, Turbulence, Shear & Vortex modifiers\n    float extraRot = radians(u_waveAngle * 0.015 - u_rotation);\n    float ec = cos(extraRot), es = sin(extraRot);\n    q = mat2(ec, -es, es, ec) * q;\n\n    // Built-In Component Density, Span & Angular Shear\n    q *= mix(1.0, clamp(u_density * 0.62, 0.35, 2.6), 0.35);\n    q.y /= max(mix(1.0, u_length, 0.45), 0.25);\n    q += vec2(q.y * u_angle1 * 0.22, q.x * (u_angle2 - 0.3) * 0.22);\n\n    float fluteDelta = u_fluteCurve - 1.0;\n    if (abs(fluteDelta) > 0.01) {\n        q.y += 0.14 * fluteDelta * sin(q.x * max(u_waveFreq, 0.4) * 1.4 + t * 0.65);\n    }\n\n    float harmDelta = (u_waveAmplitude - 1.0) * 0.14 + (u_pleatHarmonics - 1.0) * 0.1;\n    if (abs(harmDelta) > 0.01 || abs(u_waveFreqX - 1.0) > 0.01 || abs(u_waveFreqY - 1.0) > 0.01) {\n        q.x += harmDelta * sin(q.y * u_waveFreqY * 2.2 + t * 0.75);\n        q.y += harmDelta * cos(q.x * u_waveFreqX * 2.2 - t * 0.65);\n    }\n\n    int octaves = clamp(int(u_turbIter), 1, 8);\n    float turbDelta = (u_turbAmp - 0.5) * 0.18 + (u_turbFreq - 1.0) * 0.08 + float(octaves - 4) * 0.025;\n    if (abs(turbDelta) > 0.005) {\n        vec2 tw = q * max(u_turbFreq, 0.2) * 1.8;\n        for (int i = 1; i <= 8; i++) {\n            if (i > octaves) break;\n            float fi = float(i);\n            q += (turbDelta / fi) * vec2(\n                sin(tw.y * fi + t * 0.6),\n                cos(tw.x * fi - t * 0.5)\n            );\n        }\n    }\n\n    if (abs(u_warp) > 0.01) {\n        float swAngle = u_warp * 0.18 * exp(-dot(q, q) * 0.55);\n        float sc = cos(swAngle), ss = sin(swAngle);\n        q = mat2(sc, -ss, ss, sc) * q;\n    }\n\n    return q;\n}\n\nvec4 finalizeCoreComponentColor(vec3 srgbCol, vec2 p, vec2 fragCoord) {\n    int count = max(1, min(u_colors_length, int(round(max(u_colorCount, 1.0)))));\n    vec3 colLin = toLinear(clamp(srgbCol, 0.0, 1.0));\n\n    // Built-In Component 3D Relief, Valley Shadow, Bevel, Dispersion, Envelope & Contour Wireframe\n    float luma = dot(colLin, vec3(0.2126, 0.7152, 0.0722));\n    float slope = length(vec2(dFdx(luma), dFdy(luma))) * 18.0 * max(u_ridgeSharpness, 0.3);\n\n    // Built-In Component Envelope Fade In / Fade Out, Gradient & Optical Blur\n    float radEnv = length(p - vec2(u_offsetX * 0.35, -u_offsetY * 0.35));\n    float envIn = smoothstep(0.0, max(0.02, (1.0 - u_fadeIn) * 0.48), radEnv + 0.18);\n    float envOut = mix(1.0, smoothstep(2.35, 0.32, radEnv), clamp((u_fadeOut - 0.5) * 1.35, 0.0, 0.92));\n    vec3 backLin = toLinear(u_colorBack.rgb);\n    colLin = mix(backLin, colLin, clamp(envIn * envOut, 0.08, 1.0));\n\n    if (u_gradient > 0.01) {\n        float sweepPhase = clamp(p.x * 0.35 + p.y * 0.25 + 0.5, 0.0, 1.0);\n        vec3 sweepCol = paletteOklch(fract(luma * 0.65 + sweepPhase * 0.55), count);\n        colLin = mix(colLin, sweepCol, clamp(u_gradient * 0.62, 0.0, 0.85));\n    }\n\n    if (u_blur > 0.01) {\n        vec3 softAvg = paletteOklch(clamp(luma * 0.82 + 0.1, 0.0, 1.0), count);\n        colLin = mix(colLin, softAvg, clamp(u_blur * 0.45, 0.0, 0.72));\n    }\n\n    if (u_edges > 0.5) {\n        float iso = abs(fract(luma * max(u_density * 4.2, 3.0)) - 0.5) * 2.0;\n        float wire = smoothstep(0.14 + u_blur * 0.2, 0.02, iso);\n        vec3 wireCol = mix(paletteOklch(clamp(luma + 0.25, 0.0, 1.0), count), vec3(1.0), 0.45);\n        colLin = mix(colLin * 0.84, wireCol, clamp(wire * 0.88, 0.0, 1.0));\n    }\n\n    if (u_valleyDepth > 0.01) {\n        float trench = smoothstep(0.0, 0.55, luma);\n        colLin *= mix(1.0, mix(0.22, 1.08, trench), clamp(u_valleyDepth * 0.75, 0.0, 1.0));\n    }\n\n    if (abs(u_bevelWidth - 1.0) > 0.01 || abs(u_causticRim - 1.0) > 0.01 || abs(u_silkSheen - 1.0) > 0.01) {\n        float rimBevel = clamp(slope / max(u_bevelWidth, 0.25), 0.0, 1.5);\n        vec3 specCol = mix(paletteOklch(0.92, count), vec3(1.0, 0.98, 0.94), 0.5);\n        colLin += specCol * rimBevel * max(u_causticRim - 0.65, 0.0) * 0.24;\n        colLin += specCol * pow(clamp(luma, 0.0, 1.0), 3.0) * max(u_silkSheen - 0.75, 0.0) * 0.22;\n    }\n\n    float totalDisp = max(u_dispersion, 0.0) + (u_juasEnabled > 0.5 ? u_juasChromaSplit * 0.65 : 0.0);\n    if (totalDisp > 0.01) {\n        vec3 cShift = paletteOklch(clamp(luma + totalDisp * 0.14, 0.0, 1.0), count);\n        colLin.r = mix(colLin.r, cShift.r, clamp(totalDisp * 0.45, 0.0, 0.85));\n        colLin.b = mix(colLin.b, cShift.b, clamp(totalDisp * 0.35, 0.0, 0.85));\n    }\n\n    if (u_innerGlow > 0.01) {\n        float coreMask = exp(-dot(p, p) * 1.15);\n        colLin += paletteOklch(0.86, count) * coreMask * u_innerGlow * 0.28;\n    }\n\n    // Native Oklab Grade\n    if (abs(u_contrast - 1.0) > 0.01 || abs(u_saturation - 1.0) > 0.01 || abs(u_exposure - 1.0) > 0.01) {\n        vec3 lab = linearToOklab(max(colLin, 0.0));\n        float C = length(lab.yz) * clamp(u_saturation, 0.2, 2.2);\n        float h = atan(lab.z, lab.y);\n        lab.x = clamp((lab.x - 0.5) * clamp(u_contrast, 0.5, 2.0) + 0.5, 0.0, 1.0);\n        colLin = max(oklabToLinear(vec3(lab.x, C * cos(h), C * sin(h))), 0.0);\n    }\n\n    // juas.dev Studio Optical & Mastering Pipeline (Active when toggled ON)\n    if (u_juasEnabled > 0.5) {\n        vec3 jLab = linearToOklab(max(colLin, 0.0));\n        float jC = length(jLab.yz);\n        float jH = atan(jLab.z, jLab.y) + radians(u_juasHueShift);\n        float vibBoost = mix(u_juasVibrance, 1.0, smoothstep(0.0, 0.28, jC));\n        jC *= vibBoost;\n        jLab.x = pow(clamp(jLab.x, 0.0, 1.0), 1.0 / max(u_juasGamma, 0.35));\n        colLin = max(oklabToLinear(vec3(jLab.x, jC * cos(jH), jC * sin(jH))), 0.0);\n\n        if (u_juasBloom > 0.01) {\n            float bLuma = dot(colLin, vec3(0.2126, 0.7152, 0.0722));\n            colLin += colLin * smoothstep(0.35, 1.1, bLuma) * u_juasBloom * 0.75;\n        }\n        if (u_juasHalftone > 0.01) {\n            float pitch = max(u_juasHalftonePitch, 2.0) * max(u_pixelRatio, 1.0);\n            vec2 hCell = ( fract(fragCoord / pitch) - 0.5 );\n            float hLum = clamp(dot(colLin, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);\n            float dotMask = smoothstep(sqrt(hLum) * 0.68 + 0.08, sqrt(hLum) * 0.68 - 0.08, length(hCell));\n            colLin = mix(colLin, colLin * (0.18 + 0.95 * dotMask), u_juasHalftone);\n        }\n        if (u_juasScanlines > 0.01) {\n            float scan = 0.5 + 0.5 * sin(fragCoord.y * PI / max(u_pixelRatio, 1.0));\n            colLin *= mix(1.0, 0.65 + 0.35 * scan, u_juasScanlines);\n        }\n        if (u_juasPosterize >= 2.0) {\n            float steps = floor(u_juasPosterize);\n            colLin = floor(colLin * steps + 0.5) / steps;\n        }\n        if (u_juasVignette > 0.01) {\n            float vig = smoothstep(1.65, 0.25, length(p) * (0.75 + 0.45 * u_juasVignette));\n            colLin *= mix(1.0, vig, clamp(u_juasVignette, 0.0, 1.0));\n        }\n    }\n\n    vec3 outSrgb = toSrgb(clamp(colLin, 0.0, 1.0));\n    float totalGrain = (u_grainEnabled > 0.5 ? u_grainAmount : 0.0) + (u_juasEnabled > 0.5 ? u_juasGrain * 0.75 : 0.0);\n    if (totalGrain > 0.001) {\n        outSrgb = applyGradientoraGrain(outSrgb, fragCoord, clamp(totalGrain, 0.0, 1.0));\n    }\n    return vec4(outSrgb, 1.0);\n}\n\n\nmat2 rot2D(float a) {\n    float c = cos(a), s = sin(a);\n    return mat2(c, -s, s, c);\n}\n\nvoid main() {\n    vec2 fragCoord = v_uv * u_resolution;\n    vec2 uv = (fragCoord - 0.5 * u_resolution) / u_resolution.y;\n    int count = u_colors_length;\n    if (count < 1) {\n        fragColor = vec4(0.0, 0.0, 0.0, 1.0);\n        return;\n    }\n\n    vec3 s1 = seedRandom(u_seed);\n    float t = coreGetTime(u_time * u_speed * 0.85 + s1.z * 6.0);\n    uv = applyCoreComponentDomainProps(uv, t, fragCoord) * max(u_scale, 0.25);\n    vec2 cursor = (u_mousePosition.xy - 0.5) * u_mouseHover * 0.4;\n\n    float ang = radians(u_bandAngle);\n    vec2 p = rot2D(ang) * (uv - cursor) * clamp(u_lensScale * 0.22, 0.45, 2.2);\n\n    // Sweeping 3D S-curve horizon boundary with traveling atmospheric crest wave\n    float curveAmp = clamp(u_fluteCurve, 0.0, 2.0) * 0.36;\n    float curveFreq = clamp(u_lensSpacingX * 1.8, 0.6, 3.5);\n    float archWave = curveAmp * sin(p.x * curveFreq - t * 0.88 + s1.x * TAU)\n                   + curveAmp * 0.36 * cos(p.x * curveFreq * 1.7 * max(u_lensSpacingY, 0.2) + t * 0.64)\n                   + 0.18 * p.x - 0.06;\n\n    // Signed distance across the curved atmospheric horizon (positive = upper dark space, negative = lower glowing atmosphere)\n    float horizonDist = (p.y - archWave) / max(u_lensRadius * 0.75, 0.22);\n\n    // Multi-layered internal silk folds rolling beneath the glowing horizon rim\n    float innerFold1 = (0.16 + u_ephemeralAmp * 0.32) * sin(p.x * curveFreq * 2.1 - p.y * 3.2 - t * 0.95);\n    float innerFold2 = 0.12 * cos(p.x * curveFreq * 3.4 + p.y * 2.4 + t * 0.72);\n    float foldCrease = pow(0.5 + 0.5 * sin(p.x * curveFreq * 2.2 - p.y * 3.0 - t * 0.95), 4.0) * exp(-abs(horizonDist + 0.32) * 2.4);\n\n    // Sharp transition into deep midnight obsidian above the S-curve, sculpted 3D silk bloom below\n    float skyDarkness = exp(-max(horizonDist + 0.04, 0.0) * 4.4);\n    float lowerGrad = clamp(1.0 - smoothstep(-0.92, 0.20, horizonDist + innerFold1 + innerFold2 * 0.5), 0.0, 1.0);\n    float gradT = clamp(pow(lowerGrad, 1.08) * skyDarkness, 0.0, 1.0);\n\n    // Chromatic dispersion right along the glowing S-curve horizon rim\n    float split = (u_dispersionStrength + u_edgeDisp * 0.08) * 0.105;\n    vec3 colR = paletteOklch(clamp(gradT + split, 0.0, 1.0), count);\n    vec3 colG = paletteOklch(gradT, count);\n    vec3 colB = paletteOklch(clamp(gradT - split, 0.0, 1.0), count);\n    vec3 colLin = vec3(colR.r, colG.g, colB.b) * (0.02 + 0.98 * skyDarkness);\n\n    // Razor-crisp incandescent S-curve horizon crest + 3D surface-normal silk specular sheen\n    vec2 dG = clamp(vec2(dFdx(lowerGrad), dFdy(lowerGrad)) * 22.0, vec2(-1.6), vec2(1.6));\n    vec3 N = normalize(vec3(-dG.x, -dG.y, 1.0));\n    float specSilk = pow(max(dot(N, normalize(vec3(-0.45, 0.58, 0.68))), 0.0), 16.0);\n    float fresnel = pow(1.0 - max(N.z, 0.0), 2.3);\n    float crestCore = exp(-pow(horizonDist * 4.4, 2.0)) * u_causticRim * 0.92;\n    float crestHalo = exp(-abs(horizonDist) * 2.5) * u_causticRim * 0.44;\n    vec3 rimCol = paletteOklch(0.68, count);\n    vec3 hotCol = mix(paletteOklch(0.96, count), vec3(1.0, 0.97, 0.92), 0.55);\n    colLin += rimCol * (crestHalo + foldCrease * 0.36 + fresnel * 0.24) + hotCol * (crestCore + foldCrease * 0.26 + specSilk * 0.30);\n\n    vec3 col = toSrgb(acesFilm(max(colLin, 0.0) * 1.24 * u_exposure));\n    fragColor = finalizeCoreComponentColor(col, uv, fragCoord);\n}\n\n\n#undef main\n#undef v_uv\n\nfloat _sg_hash21(vec2 p) {\n  p = fract(p * vec2(123.34, 456.21));\n  p += dot(p, p + 45.32);\n  return fract(p.x * p.y);\n}\n\nfloat _sg_vnoise(vec2 p) {\n  vec2 i = floor(p);\n  vec2 f = fract(p);\n  vec2 u = f * f * (3.0 - 2.0 * f);\n  return mix(\n    mix(_sg_hash21(i), _sg_hash21(i + vec2(1.0, 0.0)), u.x),\n    mix(_sg_hash21(i + vec2(0.0, 1.0)), _sg_hash21(i + vec2(1.0, 1.0)), u.x),\n    u.y\n  );\n}\n\nfloat _sg_fbm(vec2 p) {\n  float v = 0.0;\n  float a = 0.5;\n  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);\n  for (int i = 0; i < 4; i++) {\n    v += a * _sg_vnoise(p);\n    p = rot * p * 2.04 + vec2(1.7, 3.1);\n    a *= 0.5;\n  }\n  return v;\n}\n\nvec2 _sg_originPoint(int originId) {\n  if (originId == 1) return vec2(0.5, 0.05);\n  if (originId == 2) return vec2(0.5, 0.95);\n  if (originId == 3) return vec2(0.05, 0.5);\n  if (originId == 4) return vec2(0.95, 0.5);\n  if (originId == 5) return vec2(0.10, 0.10);\n  if (originId == 6) return vec2(0.90, 0.90);\n  return vec2(0.5, 0.5);\n}\n\nfloat _sg_dirSweep(vec2 uv, int originId) {\n  if (originId == 1) return uv.y;\n  if (originId == 2) return 1.0 - uv.y;\n  if (originId == 3) return uv.x;\n  if (originId == 4) return 1.0 - uv.x;\n  if (originId == 5) return (uv.x + uv.y) * 0.5;\n  if (originId == 6) return (2.0 - uv.x - uv.y) * 0.5;\n  return length((uv - 0.5) * vec2(1.0, 1.0)) * 1.414;\n}\n\nvoid main() {\n  float enterHide = clamp(u_transEnterHide, 0.0, 1.0);\n  float exitProg = clamp(u_transExitProgress, 0.0, 1.0);\n  bool isTransitionActive = (enterHide > 0.0005 || exitProg > 0.0005);\n\n  vec2 uvWork = v_uv;\n  float vis = 1.0;\n  float rimGlow = 0.0;\n  vec2 chromaShift = vec2(0.0);\n\n  if (isTransitionActive) {\n    float aspect = u_resolution.x / max(u_resolution.y, 1.0);\n    float inten = clamp(u_transIntensity > 0.01 ? u_transIntensity : 1.0, 0.25, 1.5);\n    int originId = int(floor(u_transOrigin + 0.5));\n    vec2 originPt = _sg_originPoint(originId);\n    vec2 pAsp = (v_uv - originPt) * vec2(aspect, 1.0);\n    float dist = length(pAsp);\n    vec2 farCorner = max(originPt, 1.0 - originPt) * vec2(aspect, 1.0);\n    float maxDist = max(length(farCorner), 0.72);\n    float dirC = _sg_dirSweep(v_uv, originId);\n\n    // === PHASE A: GPU ENTER ANIMATION (16 distinct styles) ===\n    if (enterHide > 0.0005) {\n    float p = 1.0 - enterHide; // 0 -> 1\n    int st = int(floor(u_transEnterStyle + 0.5));\n\n    if (st <= 1) {\n      // 1. Editorial Veil Fade\n      uvWork = (v_uv - 0.5) * mix(1.06, 1.0, p) + 0.5;\n      float vig = smoothstep(maxDist * mix(0.25, 1.45, p), 0.0, dist);\n      vis = p * mix(0.7, 1.0, vig);\n    } else if (st == 2) {\n      // 2. Iris Aperture Bloom\n      float r = mix(-0.04, maxDist * 1.25, p);\n      float edge = smoothstep(r + 0.14, r - 0.05, dist);\n      float lensWarp = (1.0 - p) * 0.14 * inten * exp(-dist * 2.2);\n      uvWork = v_uv - (v_uv - originPt) * lensWarp;\n      vis = edge;\n      rimGlow = exp(-abs(dist - r) * 18.0) * sin(p * 3.14159) * 0.45 * inten;\n    } else if (st == 3) {\n      // 3. Velvet Curtain Sweep\n      float edgePos = mix(-0.15, 1.18, p);\n      float stretch = (1.0 - p) * 0.08 * inten;\n      uvWork = v_uv + vec2(0.0, (originId == 2 ? -stretch : stretch));\n      vis = smoothstep(edgePos + 0.14, edgePos - 0.06, dirC);\n      rimGlow = exp(-abs(dirC - edgePos) * 20.0) * sin(p * 3.14159) * 0.30 * inten;\n    } else if (st == 4) {\n      // 4. Cinematic Depth Emerge\n      float zoom = mix(1.42 * inten, 1.0, p);\n      uvWork = (v_uv - 0.5) / max(zoom, 0.5) + 0.5;\n      vis = smoothstep(0.0, 0.85, p);\n    } else if (st == 5) {\n      // 5. Organic Silk Dissolve\n      float n = _sg_fbm(v_uv * vec2(aspect * 2.8, 2.8) + vec2(0.0, -p * 0.6));\n      float field = n * 0.68 + (dist / max(maxDist, 0.1)) * 0.32;\n      float thr = mix(-0.12, 1.16, p);\n      vis = smoothstep(field - 0.12, field + 0.10, thr);\n      uvWork = v_uv + (n - 0.5) * (1.0 - p) * 0.06 * inten;\n      rimGlow = exp(-abs(field - thr) * 14.0) * sin(p * 3.14159) * 0.32 * inten;\n    } else if (st == 6) {\n      // 6. Chromatic Prism Focus\n      float sep = (1.0 - p) * 0.055 * inten;\n      chromaShift = vec2(sep, sep * 0.35);\n      uvWork = (v_uv - 0.5) * mix(1.12, 1.0, p) + 0.5;\n      vis = smoothstep(0.0, 0.78, p);\n      rimGlow = (1.0 - p) * 0.18 * inten;\n    } else if (st == 7) {\n      // 7. Prism Slit Ignition\n      float diag = abs((v_uv.x - 0.5) * 0.72 - (v_uv.y - 0.5) * 0.69);\n      float slitW = mix(0.0, 0.95, p * p);\n      vis = smoothstep(slitW + 0.08, slitW - 0.02, diag);\n      chromaShift = vec2((1.0 - p) * 0.04 * inten, -(1.0 - p) * 0.025 * inten);\n      rimGlow = exp(-abs(diag - slitW) * 28.0) * sin(p * 3.14159) * 0.75 * inten;\n    } else if (st == 8) {\n      // 8. Accordion Pleat Unfold\n      float ribs = 10.0;\n      float cell = fract(v_uv.x * ribs);\n      float idx = floor(v_uv.x * ribs) / ribs;\n      float localP = clamp((p * 1.45 - idx * 0.45), 0.0, 1.0);\n      float fanMask = smoothstep(localP + 0.08, localP - 0.04, abs(cell - 0.5) * 2.0);\n      uvWork = vec2(v_uv.x + (cell - 0.5) * (1.0 - localP) * 0.08 * inten, v_uv.y);\n      vis = fanMask * smoothstep(0.0, 0.25, p);\n      rimGlow = exp(-abs(abs(cell - 0.5) * 2.0 - localP) * 18.0) * (1.0 - localP) * 0.35 * inten;\n    } else if (st == 9) {\n      // 9. Fluted Glass Shutter\n      float flutes = 16.0;\n      float slat = fract(v_uv.x * flutes);\n      float idx = floor(v_uv.x * flutes) / flutes;\n      float localP = clamp(p * 1.4 - idx * 0.4, 0.0, 1.0);\n      float refr = (slat - 0.5) * (1.0 - localP) * 0.12 * inten;\n      uvWork = vec2(v_uv.x + refr, v_uv.y);\n      vis = smoothstep(localP + 0.06, localP - 0.02, slat);\n      rimGlow = exp(-abs(slat - localP) * 24.0) * sin(localP * 3.14159) * 0.42 * inten;\n    } else if (st == 10) {\n      // 10. Fresnel Ring Pulse\n      float ringF = fract(dist * 7.0 - p * 1.5);\n      float waveR = mix(-0.1, maxDist * 1.35, p);\n      float rMask = smoothstep(waveR + 0.18, waveR - 0.06, dist);\n      float stepBand = smoothstep(0.0, 1.0, p * 1.25 - ringF * 0.25);\n      uvWork = v_uv + normalize(pAsp + 1e-4) * (ringF - 0.5) * (1.0 - p) * 0.04 * inten;\n      vis = rMask * stepBand;\n      rimGlow = exp(-abs(dist - waveR) * 16.0) * sin(p * 3.14159) * 0.55 * inten;\n    } else if (st == 11) {\n      // 11. Liquid Mercury Sweep\n      float wave = sin(v_uv.y * 6.0 + p * 4.0) * 0.06 * inten;\n      float edge = mix(-0.18, 1.22, p);\n      float coord = dirC + wave;\n      uvWork = v_uv + vec2(cos(v_uv.y * 5.0) * 0.04, 0.0) * (1.0 - p) * inten;\n      vis = smoothstep(edge + 0.10, edge - 0.03, coord);\n      rimGlow = exp(-abs(coord - edge) * 26.0) * sin(p * 3.14159) * 0.72 * inten;\n    } else if (st == 12) {\n      // 12. LED Matrix Scanline Boot\n      vec2 grid = floor(v_uv * vec2(28.0 * aspect, 28.0));\n      vec2 cellUv = fract(v_uv * vec2(28.0 * aspect, 28.0)) - 0.5;\n      float cellRand = _sg_hash21(grid) * 0.26;\n      float rowScan = (originId == 2 ? 1.0 - v_uv.y : v_uv.y) * 0.74 + cellRand;\n      float cellOn = smoothstep(rowScan - 0.06, rowScan + 0.08, p * 1.12);\n      float sq = smoothstep(0.49, 0.36, max(abs(cellUv.x), abs(cellUv.y)));\n      vis = mix(cellOn * sq, cellOn, smoothstep(0.65, 1.0, p));\n      rimGlow = exp(-abs(rowScan - p * 1.05) * 22.0) * sq * sin(p * 3.14159) * 0.50 * inten;\n    } else if (st == 13) {\n      // 13. Solar Corona Ignition\n      float r = mix(0.05, maxDist * 1.25, p);\n      float arc = dist - r;\n      uvWork = (v_uv - originPt) * mix(0.88, 1.0, p) + originPt;\n      vis = smoothstep(0.18, -0.06, arc);\n      rimGlow = exp(-abs(arc) * 14.0) * sin(p * 3.14159) * 0.85 * inten;\n    } else if (st == 14) {\n      // 14. Caustic Ripple Rise\n      float rip = sin(v_uv.x * 16.0 + p * 7.0) * 0.035 + cos(v_uv.x * 9.0 - p * 5.0) * 0.025;\n      float edge = mix(-0.14, 1.18, p);\n      uvWork = v_uv + vec2(rip * (1.0 - p) * inten, (1.0 - p) * 0.05 * inten);\n      vis = smoothstep(edge + 0.12, edge - 0.04, v_uv.y + rip);\n      rimGlow = exp(-abs((v_uv.y + rip) - edge) * 22.0) * sin(p * 3.14159) * 0.55 * inten;\n    } else if (st == 15) {\n      // 15. Letterpress Ink Impression\n      float grain = _sg_vnoise(v_uv * vec2(aspect * 38.0, 38.0));\n      float sweep = dirC * 0.45 + grain * 0.55;\n      float thr = mix(-0.08, 1.12, p);\n      uvWork = v_uv + vec2(0.0, (1.0 - p) * 0.025 * inten);\n      vis = smoothstep(sweep - 0.10, sweep + 0.06, thr);\n    } else {\n      // 16. Cymatic Wave Resonance\n      float k = 3.14159 * 4.0;\n      float nodal = abs(cos(pAsp.x * k) * cos(pAsp.y * k));\n      float wave = mix(nodal, 0.0, p);\n      uvWork = v_uv + sin(pAsp * 12.0) * (1.0 - p) * 0.025 * inten;\n      vis = smoothstep(wave - 0.15, wave + 0.12, p * 1.18);\n      rimGlow = exp(-abs(nodal - p) * 16.0) * sin(p * 3.14159) * 0.45 * inten;\n    }\n  }\n\n  // === PHASE B: DUAL-TYPE GPU ENDING ANIMATION ===\n  if (exitProg > 0.0005) {\n    float e = exitProg; // 0 -> 1\n    int exitType = int(floor(u_transExitType + 0.5));\n    int st = int(floor(u_transExitStyle + 0.5));\n    float exitVis = 1.0;\n\n    if (exitType == 0) {\n      // --- TYPE 1: NORMAL / TIMED EXIT (16 styles) ---\n      if (st <= 1) {\n        // 1. Velocity Veil Fade\n        uvWork = (uvWork - 0.5) * mix(1.0, 0.94, e) + 0.5;\n        exitVis = 1.0 - smoothstep(0.05, 1.0, e);\n      } else if (st == 2) {\n        // 2. Iris Aperture Close\n        float r = mix(maxDist * 1.25, -0.05, e);\n        exitVis = smoothstep(r + 0.12, r - 0.04, dist);\n        uvWork = uvWork + (v_uv - originPt) * e * 0.10 * inten;\n        rimGlow += exp(-abs(dist - r) * 18.0) * sin(e * 3.14159) * 0.45 * inten;\n      } else if (st == 3) {\n        // 3. Directional Curtain Close\n        float edgePos = mix(-0.15, 1.18, e);\n        exitVis = smoothstep(edgePos - 0.06, edgePos + 0.14, dirC);\n        rimGlow += exp(-abs(dirC - edgePos) * 20.0) * sin(e * 3.14159) * 0.30 * inten;\n      } else if (st == 4) {\n        // 4. Depth Dolly Recede\n        float zoom = mix(1.0, 0.65, e * inten * 0.75);\n        uvWork = (uvWork - 0.5) / max(zoom, 0.35) + 0.5;\n        exitVis = (1.0 - e) * smoothstep(maxDist * mix(1.4, 0.2, e), 0.0, dist);\n      } else if (st == 5) {\n        // 5. Liquid Silk Vaporize\n        float n = _sg_fbm(v_uv * vec2(aspect * 3.2, 3.2) + vec2(0.0, e * 0.9));\n        float thr = mix(-0.12, 1.14, e);\n        exitVis = 1.0 - smoothstep(n - 0.10, n + 0.10, thr);\n        uvWork += (n - 0.5) * e * 0.07 * inten;\n        rimGlow += exp(-abs(n - thr) * 16.0) * sin(e * 3.14159) * 0.35 * inten;\n      } else if (st == 6) {\n        // 6. Chromatic Prism Drift\n        float sep = e * 0.065 * inten;\n        chromaShift += vec2(sep, -sep * 0.4);\n        exitVis = 1.0 - smoothstep(0.15, 1.0, e);\n      } else if (st == 7) {\n        // 7. Laser Slit Extinguish\n        float diag = abs((v_uv.x - 0.5) * 0.72 - (v_uv.y - 0.5) * 0.69);\n        float slitW = mix(0.95, 0.0, pow(e, 0.75));\n        exitVis = smoothstep(slitW + 0.06, slitW - 0.02, diag) * (1.0 - smoothstep(0.86, 1.0, e));\n        chromaShift += vec2(e * 0.035 * inten, 0.0);\n        rimGlow += exp(-abs(diag - slitW) * 30.0) * sin(e * 3.14159) * 0.80 * inten;\n      } else if (st == 8) {\n        // 8. Accordion Pleat Fold\n        float ribs = 10.0;\n        float cell = fract(v_uv.x * ribs);\n        float idx = floor(v_uv.x * ribs) / ribs;\n        float localE = clamp(e * 1.4 - idx * 0.4, 0.0, 1.0);\n        exitVis = smoothstep(1.0 - localE + 0.06, 1.0 - localE - 0.04, abs(cell - 0.5) * 2.0);\n        uvWork.x += (cell - 0.5) * localE * 0.08 * inten;\n      } else if (st == 9) {\n        // 9. Glass Louver Shut\n        float flutes = 16.0;\n        float slat = fract(v_uv.x * flutes);\n        float idx = floor(v_uv.x * flutes) / flutes;\n        float localE = clamp(e * 1.38 - idx * 0.38, 0.0, 1.0);\n        uvWork.x += (slat - 0.5) * localE * 0.13 * inten;\n        exitVis = smoothstep(localE - 0.03, localE + 0.06, slat);\n        rimGlow += exp(-abs(slat - localE) * 24.0) * sin(localE * 3.14159) * 0.42 * inten;\n      } else if (st == 10) {\n        // 10. Fresnel Ring Collapse\n        float r = mix(maxDist * 1.3, -0.08, e);\n        float ringF = fract(dist * 7.0 + e * 2.0);\n        exitVis = smoothstep(r + 0.14, r - 0.04, dist) * (1.0 - e * 0.35 * ringF);\n        rimGlow += exp(-abs(dist - r) * 18.0) * sin(e * 3.14159) * 0.58 * inten;\n      } else if (st == 11) {\n        // 11. Mercury Specular Ebb\n        float wave = sin(v_uv.y * 6.5 - e * 4.5) * 0.055 * inten;\n        float edge = mix(-0.15, 1.20, e);\n        exitVis = smoothstep(edge - 0.04, edge + 0.10, dirC + wave);\n        rimGlow += exp(-abs((dirC + wave) - edge) * 24.0) * sin(e * 3.14159) * 0.65 * inten;\n      } else if (st == 12) {\n        // 12. LED Matrix Power-Down\n        vec2 grid = floor(v_uv * vec2(28.0 * aspect, 28.0));\n        vec2 cellUv = fract(v_uv * vec2(28.0 * aspect, 28.0)) - 0.5;\n        float rowScan = (1.0 - v_uv.y) * 0.72 + _sg_hash21(grid) * 0.28;\n        float cellAlive = 1.0 - smoothstep(rowScan - 0.06, rowScan + 0.08, e * 1.12);\n        float sq = smoothstep(0.49, 0.35, max(abs(cellUv.x), abs(cellUv.y)));\n        exitVis = mix(cellAlive, cellAlive * sq, smoothstep(0.0, 0.35, e));\n        rimGlow += exp(-abs(rowScan - e * 1.05) * 20.0) * sq * sin(e * 3.14159) * 0.45 * inten;\n      } else if (st == 13) {\n        // 13. Eclipse Horizon Dim\n        float shadowR = mix(-0.08, maxDist * 1.35, e);\n        float dShadow = length((v_uv - vec2(0.5, 0.48)) * vec2(aspect, 1.0));\n        exitVis = smoothstep(shadowR - 0.04, shadowR + 0.14, dShadow);\n        rimGlow += exp(-abs(dShadow - shadowR) * 16.0) * sin(e * 3.14159) * 0.75 * inten;\n      } else if (st == 14) {\n        // 14. Caustic Tide Recede\n        float rip = sin(v_uv.x * 15.0 - e * 6.0) * 0.035;\n        float tide = mix(1.16, -0.14, e);\n        uvWork.y += e * 0.08 * inten;\n        exitVis = smoothstep(tide + 0.10, tide - 0.04, v_uv.y + rip);\n        rimGlow += exp(-abs((v_uv.y + rip) - tide) * 20.0) * sin(e * 3.14159) * 0.50 * inten;\n      } else if (st == 15) {\n        // 15. Print Plate Lift\n        float grain = _sg_vnoise(v_uv * vec2(aspect * 36.0, 36.0));\n        float field = (1.0 - dirC) * 0.45 + grain * 0.55;\n        exitVis = 1.0 - smoothstep(field - 0.08, field + 0.08, e * 1.14);\n      } else {\n        // 16. Harmonic Wave Dampen\n        float nodal = abs(cos(pAsp.x * 12.56) * cos(pAsp.y * 12.56));\n        uvWork += sin(pAsp * 10.0) * e * 0.03 * inten;\n        exitVis = 1.0 - smoothstep(nodal - 0.15, nodal + 0.15, e * 1.25);\n      }\n    } else {\n      // --- TYPE 2: SCROLL-TO-NEXT-SECTION HANDOFF (12 dedicated scroll styles) ---\n      if (st <= 1) {\n        // 1. Parallax Veil Lift — shader glides upward with momentum as next section rises from bottom\n        float lift = e * 1.15;\n        uvWork.y = v_uv.y - e * 0.24 * inten;\n        exitVis = smoothstep(lift - 0.14, lift + 0.06, v_uv.y);\n        rimGlow += exp(-abs(v_uv.y - lift) * 18.0) * sin(e * 3.14159) * 0.32 * inten;\n      } else if (st == 2) {\n        // 2. Depth Portal Zoom — camera dives into center opening portal into the next section\n        float zoom = mix(1.0, 1.48 * inten, e);\n        uvWork = (v_uv - 0.5) / max(zoom, 0.5) + 0.5;\n        float portalR = mix(-0.04, maxDist * 1.08, pow(e, 1.15));\n        exitVis = smoothstep(portalR - 0.05, portalR + 0.10, dist);\n        rimGlow += exp(-abs(dist - portalR) * 20.0) * sin(e * 3.14159) * 0.65 * inten;\n      } else if (st == 3) {\n        // 3. 3D Horizon Fold — compresses upward into a perspective horizon band\n        float foldLine = mix(-0.04, 1.08, e);\n        float persp = 1.0 + e * 0.45 * inten * (1.0 - v_uv.y);\n        uvWork = vec2((v_uv.x - 0.5) * persp + 0.5, (v_uv.y - foldLine) / max(1.0 - e * 0.65, 0.2));\n        exitVis = smoothstep(foldLine - 0.05, foldLine + 0.09, v_uv.y) * (1.0 - smoothstep(0.88, 1.0, e));\n        rimGlow += exp(-abs(v_uv.y - foldLine) * 26.0) * sin(e * 3.14159) * 0.55 * inten;\n      } else if (st == 4) {\n        // 4. Atmospheric Cross-Dissolve\n        uvWork = (v_uv - 0.5) * mix(1.0, 1.08, e) + 0.5;\n        exitVis = 1.0 - smoothstep(0.0, 1.0, e);\n      } else if (st == 5) {\n        // 5. Chromatic Split Curtain — parts left & right from center seam\n        float halfDist = abs(v_uv.x - 0.5) * 2.0;\n        float gap = mix(-0.06, 1.12, e);\n        float side = sign(v_uv.x - 0.5);\n        uvWork.x = v_uv.x - side * e * 0.18 * inten;\n        chromaShift += vec2(side * e * 0.032 * inten, 0.0);\n        exitVis = smoothstep(gap - 0.05, gap + 0.09, halfDist);\n        rimGlow += exp(-abs(halfDist - gap) * 24.0) * sin(e * 3.14159) * 0.55 * inten;\n      } else if (st == 6) {\n        // 6. Liquid Melt Handoff — organic wave-curved melt rises from bottom\n        float meltWave = _sg_fbm(vec2(v_uv.x * aspect * 2.6, v_uv.y * 2.2 - e * 1.4)) * 0.24 * inten;\n        float edge = mix(-0.18, 1.24, e);\n        uvWork.y = v_uv.y - e * 0.14 * inten;\n        exitVis = smoothstep(edge - 0.08, edge + 0.08, v_uv.y + meltWave);\n        rimGlow += exp(-abs((v_uv.y + meltWave) - edge) * 20.0) * sin(e * 3.14159) * 0.48 * inten;\n      } else if (st == 7) {\n        // 7. Fluted Glass Louver Wipe — architectural glass slats open with scroll\n        float flutes = 14.0;\n        float slat = fract(v_uv.x * flutes);\n        float idx = floor(v_uv.x * flutes) / flutes;\n        float localE = clamp(e * 1.35 - idx * 0.35, 0.0, 1.0);\n        uvWork.x += (slat - 0.5) * localE * 0.14 * inten;\n        exitVis = smoothstep(localE - 0.03, localE + 0.06, slat);\n        rimGlow += exp(-abs(slat - localE) * 24.0) * sin(localE * 3.14159) * 0.48 * inten;\n      } else if (st == 8) {\n        // 8. Optical Iris Peel — concentric Fresnel aperture peels open on scroll\n        float peelR = mix(-0.04, maxDist * 1.08, pow(e, 1.08));\n        float ring = sin(dist * 24.0 - e * 8.0) * 0.015 * inten;\n        uvWork = v_uv + normalize(pAsp + 1e-4) * ring * e;\n        exitVis = smoothstep(peelR - 0.04, peelR + 0.10, dist);\n        rimGlow += exp(-abs(dist - peelR) * 22.0) * sin(e * 3.14159) * 0.62 * inten;\n      } else if (st == 9) {\n        // 9. LED Matrix Scanline Sweep — square LED tiles sweep away bottom-to-top\n        vec2 grid = floor(v_uv * vec2(26.0 * aspect, 26.0));\n        vec2 cellUv = fract(v_uv * vec2(26.0 * aspect, 26.0)) - 0.5;\n        float scan = v_uv.y * 0.76 + _sg_hash21(grid) * 0.24;\n        float alive = smoothstep(e * 1.14 - 0.08, e * 1.14 + 0.06, scan);\n        float sq = smoothstep(0.49, 0.35, max(abs(cellUv.x), abs(cellUv.y)));\n        exitVis = mix(alive, alive * sq, smoothstep(0.0, 0.25, e));\n        rimGlow += exp(-abs(scan - e * 1.08) * 22.0) * sq * sin(e * 3.14159) * 0.55 * inten;\n      } else if (st == 10) {\n        // 10. Accordion Pleat Retract — architectural pleats gather upward on scroll\n        float bands = 8.0;\n        float bandFrac = fract(v_uv.y * bands);\n        float bandIdx = floor(v_uv.y * bands) / bands;\n        float localE = clamp(e * 1.42 - bandIdx * 0.42, 0.0, 1.0);\n        uvWork.y -= localE * 0.16 * inten;\n        exitVis = smoothstep(localE - 0.04, localE + 0.07, bandFrac);\n        rimGlow += exp(-abs(bandFrac - localE) * 20.0) * sin(localE * 3.14159) * 0.40 * inten;\n      } else if (st == 11) {\n        // 11. Diagonal Prism Beam Wipe — angled spectral beam sweeps across viewport\n        float diag = (v_uv.x * 0.62 + v_uv.y * 0.78);\n        float edge = mix(-0.15, 1.55, e);\n        chromaShift += vec2(e * 0.03 * inten, -e * 0.02 * inten);\n        exitVis = smoothstep(edge - 0.06, edge + 0.10, diag);\n        rimGlow += exp(-abs(diag - edge) * 24.0) * sin(e * 3.14159) * 0.78 * inten;\n      } else {\n        // 12. Caustic Ripple Submerge — harmonic wave front washes upward into next section\n        float wave = sin(v_uv.x * 14.0 + e * 7.0) * 0.045 * inten + cos(v_uv.x * 7.0 - e * 4.0) * 0.025;\n        float edge = mix(-0.16, 1.22, e);\n        uvWork.y = v_uv.y - e * 0.18 * inten + wave * 0.35;\n        exitVis = smoothstep(edge - 0.07, edge + 0.09, v_uv.y + wave);\n        rimGlow += exp(-abs((v_uv.y + wave) - edge) * 20.0) * sin(e * 3.14159) * 0.58 * inten;\n      }\n    }\n\n    vis *= exitVis;\n  }\n  }\n\n  // Single invocation of _sg_shaderMain() keeps GLSL compilation 4x faster across all 212 templates\n  _sg_uv = isTransitionActive ? clamp(uvWork, vec2(0.001), vec2(0.999)) : v_uv;\n  _sg_shaderMain();\n  if (!isTransitionActive) {\n    return;\n  }\n\n  vec3 col = fragColor.rgb;\n\n  // Single-pass GPU spectral dispersion via WebGL2 screen-space hardware derivatives\n  if (length(chromaShift) > 0.0005) {\n    vec2 pxShift = chromaShift * u_resolution * 0.42;\n    vec3 dx = dFdx(col);\n    vec3 dy = dFdy(col);\n    vec3 delta = clamp(dx * pxShift.x + dy * pxShift.y, vec3(-0.42), vec3(0.42));\n    col = clamp(vec3(col.r + delta.r * 1.45, col.g, col.b - delta.b * 1.45), 0.0, 1.0);\n  }\n\n  vec3 backdrop = u_transBgColor.a > 0.01 ? u_transBgColor.rgb : vec3(0.024, 0.024, 0.035);\n  vec3 rimTint = mix(vec3(0.86, 0.90, 1.0), col + vec3(0.35), 0.55);\n  vec3 finalCol = mix(backdrop, col, clamp(vis, 0.0, 1.0)) + rimTint * clamp(rimGlow, 0.0, 1.1) * (0.25 + 0.75 * clamp(vis, 0.0, 1.0));\n  fragColor = vec4(finalCol, 1.0);\n}\n";

const DEFAULT_SCALAR_UNIFORMS: Record<string, number> = {
  "u_colorCount": 5,
  "u_grainEnabled": 1,
  "u_grainAmount": 0.28,
  "u_density": 1.6,
  "u_angle1": 0,
  "u_angle2": 0,
  "u_length": 1.1,
  "u_edges": 0,
  "u_blur": 0,
  "u_fadeIn": 1,
  "u_fadeOut": 0.3,
  "u_gradient": 0,
  "u_rotation": 0,
  "u_offsetX": 0,
  "u_offsetY": 0,
  "u_seed": 418,
  "u_speed": 0.48,
  "u_scale": 1,
  "u_waveAngle": 0,
  "u_distBias": 0,
  "u_centerBiasX": 0,
  "u_aspectStretch": 1,
  "u_fluteCurve": 0.95,
  "u_waveFreq": 2,
  "u_waveFreqX": 1,
  "u_waveFreqY": 1,
  "u_waveAmplitude": 1,
  "u_pleatHarmonics": 1,
  "u_ridgeSharpness": 1,
  "u_turbAmp": 0.5,
  "u_turbFreq": 1,
  "u_turbIter": 4,
  "u_warp": 0,
  "u_valleyDepth": 0,
  "u_silkSheen": 1,
  "u_causticRim": 1.15,
  "u_bevelWidth": 1,
  "u_dispersion": 0,
  "u_innerGlow": 0,
  "u_mousePush": 0.5,
  "u_mouseRadius": 0.5,
  "u_contrast": 1,
  "u_saturation": 1,
  "u_exposure": 1,
  "u_ephemeralAmp": 0.1,
  "u_lensScale": 4.5,
  "u_lensSpacingX": 0.78,
  "u_lensSpacingY": 0.92,
  "u_bandAngle": -18,
  "u_lensRadius": 0.88,
  "u_dispersionStrength": 0.45,
  "u_edgeDisp": 1.8,
  "u_juasEnabled": 0,
  "u_juasTimeSpeed": 1,
  "u_juasTimeOffset": 0,
  "u_juasZoom": 1,
  "u_juasRotate": 0,
  "u_juasPanX": 0,
  "u_juasPanY": 0,
  "u_juasKaleido": 0,
  "u_juasPolarWrap": 0,
  "u_juasRippleAmp": 0,
  "u_juasRippleFreq": 6,
  "u_juasPixelate": 0,
  "u_juasGlitch": 0,
  "u_juasChromaSplit": 0.22,
  "u_juasHalftone": 0,
  "u_juasHalftonePitch": 3.5,
  "u_juasScanlines": 0,
  "u_juasGrain": 0.14,
  "u_juasVignette": 0.28,
  "u_juasBloom": 0.25,
  "u_juasHueShift": 0,
  "u_juasVibrance": 1.12,
  "u_juasGamma": 1,
  "u_juasPosterize": 0
};

const DEFAULT_COLOR_UNIFORMS: Record<string, string> = {
  "u_colorBack": "#000000"
};

const DEFAULT_PALETTE_HEX: string[] = [
  "#0a081c",
  "#4438ca",
  "#ec4899",
  "#ff8a4c",
  "#fff1d6"
];

export const DEFAULT_PROPS: Record<string, unknown> = {
  "colors": [
    "#0a081c",
    "#4438ca",
    "#ec4899",
    "#ff8a4c",
    "#fff1d6"
  ],
  "u_colors": [
    "#0a081c",
    "#4438ca",
    "#ec4899",
    "#ff8a4c",
    "#fff1d6"
  ],
  "colorCount": 5,
  "u_colorCount": 5,
  "colorBack": "#000000",
  "u_colorBack": "#000000",
  "grainEnabled": true,
  "u_grainEnabled": true,
  "grainAmount": 0.28,
  "u_grainAmount": 0.28,
  "density": 1.6,
  "u_density": 1.6,
  "angle1": 0,
  "u_angle1": 0,
  "angle2": 0,
  "u_angle2": 0,
  "length": 1.1,
  "u_length": 1.1,
  "edges": false,
  "u_edges": false,
  "blur": 0,
  "u_blur": 0,
  "fadeIn": 1,
  "u_fadeIn": 1,
  "fadeOut": 0.3,
  "u_fadeOut": 0.3,
  "gradient": 0,
  "u_gradient": 0,
  "rotation": 0,
  "u_rotation": 0,
  "offsetX": 0,
  "u_offsetX": 0,
  "offsetY": 0,
  "u_offsetY": 0,
  "seed": 418,
  "u_seed": 418,
  "speed": 0.48,
  "u_speed": 0.48,
  "scale": 1,
  "u_scale": 1,
  "waveAngle": 0,
  "u_waveAngle": 0,
  "distBias": 0,
  "u_distBias": 0,
  "centerBiasX": 0,
  "u_centerBiasX": 0,
  "aspectStretch": 1,
  "u_aspectStretch": 1,
  "fluteCurve": 0.95,
  "u_fluteCurve": 0.95,
  "waveFreq": 2,
  "u_waveFreq": 2,
  "waveFreqX": 1,
  "u_waveFreqX": 1,
  "waveFreqY": 1,
  "u_waveFreqY": 1,
  "waveAmplitude": 1,
  "u_waveAmplitude": 1,
  "pleatHarmonics": 1,
  "u_pleatHarmonics": 1,
  "ridgeSharpness": 1,
  "u_ridgeSharpness": 1,
  "turbAmp": 0.5,
  "u_turbAmp": 0.5,
  "turbFreq": 1,
  "u_turbFreq": 1,
  "turbIter": 4,
  "u_turbIter": 4,
  "warp": 0,
  "u_warp": 0,
  "valleyDepth": 0,
  "u_valleyDepth": 0,
  "silkSheen": 1,
  "u_silkSheen": 1,
  "causticRim": 1.15,
  "u_causticRim": 1.15,
  "bevelWidth": 1,
  "u_bevelWidth": 1,
  "dispersion": 0,
  "u_dispersion": 0,
  "innerGlow": 0,
  "u_innerGlow": 0,
  "mousePush": 0.5,
  "u_mousePush": 0.5,
  "mouseRadius": 0.5,
  "u_mouseRadius": 0.5,
  "contrast": 1,
  "u_contrast": 1,
  "saturation": 1,
  "u_saturation": 1,
  "exposure": 1,
  "u_exposure": 1,
  "ephemeralAmp": 0.1,
  "u_ephemeralAmp": 0.1,
  "lensScale": 4.5,
  "u_lensScale": 4.5,
  "lensSpacingX": 0.78,
  "u_lensSpacingX": 0.78,
  "lensSpacingY": 0.92,
  "u_lensSpacingY": 0.92,
  "bandAngle": -18,
  "u_bandAngle": -18,
  "lensRadius": 0.88,
  "u_lensRadius": 0.88,
  "dispersionStrength": 0.45,
  "u_dispersionStrength": 0.45,
  "edgeDisp": 1.8,
  "u_edgeDisp": 1.8,
  "juasEnabled": false,
  "u_juasEnabled": false,
  "juasTimeSpeed": 1,
  "u_juasTimeSpeed": 1,
  "juasTimeOffset": 0,
  "u_juasTimeOffset": 0,
  "juasZoom": 1,
  "u_juasZoom": 1,
  "juasRotate": 0,
  "u_juasRotate": 0,
  "juasPanX": 0,
  "u_juasPanX": 0,
  "juasPanY": 0,
  "u_juasPanY": 0,
  "juasKaleido": 0,
  "u_juasKaleido": 0,
  "juasPolarWrap": 0,
  "u_juasPolarWrap": 0,
  "juasRippleAmp": 0,
  "u_juasRippleAmp": 0,
  "juasRippleFreq": 6,
  "u_juasRippleFreq": 6,
  "juasPixelate": 0,
  "u_juasPixelate": 0,
  "juasGlitch": 0,
  "u_juasGlitch": 0,
  "juasChromaSplit": 0.22,
  "u_juasChromaSplit": 0.22,
  "juasHalftone": 0,
  "u_juasHalftone": 0,
  "juasHalftonePitch": 3.5,
  "u_juasHalftonePitch": 3.5,
  "juasScanlines": 0,
  "u_juasScanlines": 0,
  "juasGrain": 0.14,
  "u_juasGrain": 0.14,
  "juasVignette": 0.28,
  "u_juasVignette": 0.28,
  "juasBloom": 0.25,
  "u_juasBloom": 0.25,
  "juasHueShift": 0,
  "u_juasHueShift": 0,
  "juasVibrance": 1.12,
  "u_juasVibrance": 1.12,
  "juasGamma": 1,
  "u_juasGamma": 1,
  "juasPosterize": 0,
  "u_juasPosterize": 0,
  "color1": "#0a081c",
  "color2": "#4438ca",
  "color3": "#ec4899",
  "color4": "#ff8a4c",
  "color5": "#fff1d6"
};

export const COMPONENT_PRESETS: Record<string, Record<string, unknown>> = {
  "preset1": {
    "u_colors": [
      "#0a081c",
      "#4438ca",
      "#ec4899",
      "#ff8a4c",
      "#fff1d6"
    ],
    "color1": "#0a081c",
    "color2": "#4438ca",
    "color3": "#ec4899",
    "color4": "#ff8a4c",
    "color5": "#fff1d6",
    "colorCount": 5,
    "u_colorCount": 5,
    "colorBack": "#000000",
    "u_colorBack": "#000000",
    "grainEnabled": true,
    "u_grainEnabled": true,
    "grainAmount": 0.28,
    "u_grainAmount": 0.28,
    "density": 1.6,
    "u_density": 1.6,
    "angle1": 0,
    "u_angle1": 0,
    "angle2": 0,
    "u_angle2": 0,
    "length": 1.1,
    "u_length": 1.1,
    "edges": false,
    "u_edges": false,
    "blur": 0,
    "u_blur": 0,
    "fadeIn": 1,
    "u_fadeIn": 1,
    "fadeOut": 0.3,
    "u_fadeOut": 0.3,
    "gradient": 0,
    "u_gradient": 0,
    "rotation": 0,
    "u_rotation": 0,
    "offsetX": 0,
    "u_offsetX": 0,
    "offsetY": 0,
    "u_offsetY": 0,
    "seed": 418,
    "u_seed": 418,
    "speed": 0.48,
    "u_speed": 0.48,
    "scale": 1,
    "u_scale": 1,
    "waveAngle": 0,
    "u_waveAngle": 0,
    "distBias": 0,
    "u_distBias": 0,
    "centerBiasX": 0,
    "u_centerBiasX": 0,
    "aspectStretch": 1,
    "u_aspectStretch": 1,
    "fluteCurve": 0.95,
    "u_fluteCurve": 0.95,
    "waveFreq": 2,
    "u_waveFreq": 2,
    "waveFreqX": 1,
    "u_waveFreqX": 1,
    "waveFreqY": 1,
    "u_waveFreqY": 1,
    "waveAmplitude": 1,
    "u_waveAmplitude": 1,
    "pleatHarmonics": 1,
    "u_pleatHarmonics": 1,
    "ridgeSharpness": 1,
    "u_ridgeSharpness": 1,
    "turbAmp": 0.5,
    "u_turbAmp": 0.5,
    "turbFreq": 1,
    "u_turbFreq": 1,
    "turbIter": 4,
    "u_turbIter": 4,
    "warp": 0,
    "u_warp": 0,
    "valleyDepth": 0,
    "u_valleyDepth": 0,
    "silkSheen": 1,
    "u_silkSheen": 1,
    "causticRim": 1.15,
    "u_causticRim": 1.15,
    "bevelWidth": 1,
    "u_bevelWidth": 1,
    "dispersion": 0,
    "u_dispersion": 0,
    "innerGlow": 0,
    "u_innerGlow": 0,
    "mousePush": 0.5,
    "u_mousePush": 0.5,
    "mouseRadius": 0.5,
    "u_mouseRadius": 0.5,
    "contrast": 1,
    "u_contrast": 1,
    "saturation": 1,
    "u_saturation": 1,
    "exposure": 1,
    "u_exposure": 1,
    "ephemeralAmp": 0.1,
    "u_ephemeralAmp": 0.1,
    "lensScale": 4.5,
    "u_lensScale": 4.5,
    "lensSpacingX": 0.78,
    "u_lensSpacingX": 0.78,
    "lensSpacingY": 0.92,
    "u_lensSpacingY": 0.92,
    "bandAngle": -18,
    "u_bandAngle": -18,
    "lensRadius": 0.88,
    "u_lensRadius": 0.88,
    "dispersionStrength": 0.45,
    "u_dispersionStrength": 0.45,
    "edgeDisp": 1.8,
    "u_edgeDisp": 1.8,
    "juasEnabled": false,
    "u_juasEnabled": false,
    "juasTimeSpeed": 1,
    "u_juasTimeSpeed": 1,
    "juasTimeOffset": 0,
    "u_juasTimeOffset": 0,
    "juasZoom": 1,
    "u_juasZoom": 1,
    "juasRotate": 0,
    "u_juasRotate": 0,
    "juasPanX": 0,
    "u_juasPanX": 0,
    "juasPanY": 0,
    "u_juasPanY": 0,
    "juasKaleido": 0,
    "u_juasKaleido": 0,
    "juasPolarWrap": 0,
    "u_juasPolarWrap": 0,
    "juasRippleAmp": 0,
    "u_juasRippleAmp": 0,
    "juasRippleFreq": 6,
    "u_juasRippleFreq": 6,
    "juasPixelate": 0,
    "u_juasPixelate": 0,
    "juasGlitch": 0,
    "u_juasGlitch": 0,
    "juasChromaSplit": 0.22,
    "u_juasChromaSplit": 0.22,
    "juasHalftone": 0,
    "u_juasHalftone": 0,
    "juasHalftonePitch": 3.5,
    "u_juasHalftonePitch": 3.5,
    "juasScanlines": 0,
    "u_juasScanlines": 0,
    "juasGrain": 0.14,
    "u_juasGrain": 0.14,
    "juasVignette": 0.28,
    "u_juasVignette": 0.28,
    "juasBloom": 0.25,
    "u_juasBloom": 0.25,
    "juasHueShift": 0,
    "u_juasHueShift": 0,
    "juasVibrance": 1.12,
    "u_juasVibrance": 1.12,
    "juasGamma": 1,
    "u_juasGamma": 1,
    "juasPosterize": 0,
    "u_juasPosterize": 0
  },
  "preset2": {
    "u_colors": [
      "#040612",
      "#0e74f4",
      "#f43f5e",
      "#fde047",
      "#ffffff"
    ],
    "color1": "#040612",
    "color2": "#0e74f4",
    "color3": "#f43f5e",
    "color4": "#fde047",
    "color5": "#ffffff",
    "colorCount": 5,
    "u_colorCount": 5,
    "colorBack": "#000000",
    "u_colorBack": "#000000",
    "grainEnabled": true,
    "u_grainEnabled": true,
    "grainAmount": 0.28,
    "u_grainAmount": 0.28,
    "density": 1.6,
    "u_density": 1.6,
    "angle1": 0,
    "u_angle1": 0,
    "angle2": 0,
    "u_angle2": 0,
    "length": 1.1,
    "u_length": 1.1,
    "edges": false,
    "u_edges": false,
    "blur": 0,
    "u_blur": 0,
    "fadeIn": 1,
    "u_fadeIn": 1,
    "fadeOut": 0.3,
    "u_fadeOut": 0.3,
    "gradient": 0,
    "u_gradient": 0,
    "rotation": 0,
    "u_rotation": 0,
    "offsetX": 0,
    "u_offsetX": 0,
    "offsetY": 0,
    "u_offsetY": 0,
    "seed": 418,
    "u_seed": 418,
    "speed": 0.48,
    "u_speed": 0.48,
    "scale": 1,
    "u_scale": 1,
    "waveAngle": 0,
    "u_waveAngle": 0,
    "distBias": 0,
    "u_distBias": 0,
    "centerBiasX": 0,
    "u_centerBiasX": 0,
    "aspectStretch": 1,
    "u_aspectStretch": 1,
    "fluteCurve": 1.75,
    "u_fluteCurve": 1.75,
    "waveFreq": 2,
    "u_waveFreq": 2,
    "waveFreqX": 1,
    "u_waveFreqX": 1,
    "waveFreqY": 1,
    "u_waveFreqY": 1,
    "waveAmplitude": 1,
    "u_waveAmplitude": 1,
    "pleatHarmonics": 1,
    "u_pleatHarmonics": 1,
    "ridgeSharpness": 1,
    "u_ridgeSharpness": 1,
    "turbAmp": 0.5,
    "u_turbAmp": 0.5,
    "turbFreq": 1,
    "u_turbFreq": 1,
    "turbIter": 4,
    "u_turbIter": 4,
    "warp": 0,
    "u_warp": 0,
    "valleyDepth": 0,
    "u_valleyDepth": 0,
    "silkSheen": 1,
    "u_silkSheen": 1,
    "causticRim": 1.85,
    "u_causticRim": 1.85,
    "bevelWidth": 1,
    "u_bevelWidth": 1,
    "dispersion": 0,
    "u_dispersion": 0,
    "innerGlow": 0,
    "u_innerGlow": 0,
    "mousePush": 0.5,
    "u_mousePush": 0.5,
    "mouseRadius": 0.5,
    "u_mouseRadius": 0.5,
    "contrast": 1,
    "u_contrast": 1,
    "saturation": 1,
    "u_saturation": 1,
    "exposure": 1,
    "u_exposure": 1,
    "ephemeralAmp": 0.1,
    "u_ephemeralAmp": 0.1,
    "lensScale": 4.5,
    "u_lensScale": 4.5,
    "lensSpacingX": 0.78,
    "u_lensSpacingX": 0.78,
    "lensSpacingY": 0.92,
    "u_lensSpacingY": 0.92,
    "bandAngle": 28,
    "u_bandAngle": 28,
    "lensRadius": 0.36,
    "u_lensRadius": 0.36,
    "dispersionStrength": 0.88,
    "u_dispersionStrength": 0.88,
    "edgeDisp": 1.8,
    "u_edgeDisp": 1.8,
    "juasEnabled": false,
    "u_juasEnabled": false
  },
  "preset3": {
    "u_colors": [
      "#0c222a",
      "#264653",
      "#9c2b2b",
      "#f4a261",
      "#ffffff"
    ],
    "color1": "#0c222a",
    "color2": "#264653",
    "color3": "#9c2b2b",
    "color4": "#f4a261",
    "color5": "#ffffff",
    "colorCount": 5,
    "u_colorCount": 5,
    "colorBack": "#000000",
    "u_colorBack": "#000000",
    "grainEnabled": true,
    "u_grainEnabled": true,
    "grainAmount": 0.28,
    "u_grainAmount": 0.28,
    "density": 1.6,
    "u_density": 1.6,
    "angle1": 0,
    "u_angle1": 0,
    "angle2": 0,
    "u_angle2": 0,
    "length": 1.1,
    "u_length": 1.1,
    "edges": false,
    "u_edges": false,
    "blur": 0,
    "u_blur": 0,
    "fadeIn": 1,
    "u_fadeIn": 1,
    "fadeOut": 0.3,
    "u_fadeOut": 0.3,
    "gradient": 0,
    "u_gradient": 0,
    "rotation": 0,
    "u_rotation": 0,
    "offsetX": 0,
    "u_offsetX": 0,
    "offsetY": 0,
    "u_offsetY": 0,
    "seed": 418,
    "u_seed": 418,
    "speed": 0.48,
    "u_speed": 0.48,
    "scale": 1,
    "u_scale": 1,
    "waveAngle": 0,
    "u_waveAngle": 0,
    "distBias": -0.26,
    "u_distBias": -0.26,
    "centerBiasX": 0,
    "u_centerBiasX": 0,
    "aspectStretch": 1,
    "u_aspectStretch": 1,
    "fluteCurve": 0.22,
    "u_fluteCurve": 0.22,
    "waveFreq": 2,
    "u_waveFreq": 2,
    "waveFreqX": 1,
    "u_waveFreqX": 1,
    "waveFreqY": 1,
    "u_waveFreqY": 1,
    "waveAmplitude": 1,
    "u_waveAmplitude": 1,
    "pleatHarmonics": 1,
    "u_pleatHarmonics": 1,
    "ridgeSharpness": 1,
    "u_ridgeSharpness": 1,
    "turbAmp": 0.5,
    "u_turbAmp": 0.5,
    "turbFreq": 1,
    "u_turbFreq": 1,
    "turbIter": 4,
    "u_turbIter": 4,
    "warp": 0,
    "u_warp": 0,
    "valleyDepth": 0,
    "u_valleyDepth": 0,
    "silkSheen": 1,
    "u_silkSheen": 1,
    "causticRim": 1.15,
    "u_causticRim": 1.15,
    "bevelWidth": 1,
    "u_bevelWidth": 1,
    "dispersion": 0,
    "u_dispersion": 0,
    "innerGlow": 0,
    "u_innerGlow": 0,
    "mousePush": 0.5,
    "u_mousePush": 0.5,
    "mouseRadius": 0.5,
    "u_mouseRadius": 0.5,
    "contrast": 1,
    "u_contrast": 1,
    "saturation": 1,
    "u_saturation": 1,
    "exposure": 1,
    "u_exposure": 1,
    "ephemeralAmp": 0.1,
    "u_ephemeralAmp": 0.1,
    "lensScale": 4.5,
    "u_lensScale": 4.5,
    "lensSpacingX": 1.42,
    "u_lensSpacingX": 1.42,
    "lensSpacingY": 0.92,
    "u_lensSpacingY": 0.92,
    "bandAngle": 0,
    "u_bandAngle": 0,
    "lensRadius": 1.28,
    "u_lensRadius": 1.28,
    "dispersionStrength": 0.45,
    "u_dispersionStrength": 0.45,
    "edgeDisp": 1.8,
    "u_edgeDisp": 1.8,
    "juasEnabled": false,
    "u_juasEnabled": false
  },
  "preset4": {
    "u_colors": [
      "#160c14",
      "#3f88c5",
      "#d72638",
      "#f49d37",
      "#ffecd1"
    ],
    "color1": "#160c14",
    "color2": "#3f88c5",
    "color3": "#d72638",
    "color4": "#f49d37",
    "color5": "#ffecd1",
    "colorCount": 5,
    "u_colorCount": 5,
    "colorBack": "#000000",
    "u_colorBack": "#000000",
    "grainEnabled": true,
    "u_grainEnabled": true,
    "grainAmount": 0.28,
    "u_grainAmount": 0.28,
    "density": 1.6,
    "u_density": 1.6,
    "angle1": 0,
    "u_angle1": 0,
    "angle2": 0,
    "u_angle2": 0,
    "length": 1.1,
    "u_length": 1.1,
    "edges": false,
    "u_edges": false,
    "blur": 0,
    "u_blur": 0,
    "fadeIn": 1,
    "u_fadeIn": 1,
    "fadeOut": 0.3,
    "u_fadeOut": 0.3,
    "gradient": 0,
    "u_gradient": 0,
    "rotation": 0,
    "u_rotation": 0,
    "offsetX": 0,
    "u_offsetX": 0,
    "offsetY": 0,
    "u_offsetY": 0,
    "seed": 418,
    "u_seed": 418,
    "speed": 0.48,
    "u_speed": 0.48,
    "scale": 1,
    "u_scale": 1,
    "waveAngle": 0,
    "u_waveAngle": 0,
    "distBias": 0,
    "u_distBias": 0,
    "centerBiasX": 0,
    "u_centerBiasX": 0,
    "aspectStretch": 1,
    "u_aspectStretch": 1,
    "fluteCurve": 1.42,
    "u_fluteCurve": 1.42,
    "waveFreq": 2,
    "u_waveFreq": 2,
    "waveFreqX": 1,
    "u_waveFreqX": 1,
    "waveFreqY": 1,
    "u_waveFreqY": 1,
    "waveAmplitude": 1,
    "u_waveAmplitude": 1,
    "pleatHarmonics": 1,
    "u_pleatHarmonics": 1,
    "ridgeSharpness": 1,
    "u_ridgeSharpness": 1,
    "turbAmp": 0.5,
    "u_turbAmp": 0.5,
    "turbFreq": 1,
    "u_turbFreq": 1,
    "turbIter": 4,
    "u_turbIter": 4,
    "warp": 0,
    "u_warp": 0,
    "valleyDepth": 0.75,
    "u_valleyDepth": 0.75,
    "silkSheen": 1,
    "u_silkSheen": 1,
    "causticRim": 1.15,
    "u_causticRim": 1.15,
    "bevelWidth": 1,
    "u_bevelWidth": 1,
    "dispersion": 0,
    "u_dispersion": 0,
    "innerGlow": 0,
    "u_innerGlow": 0,
    "mousePush": 0.5,
    "u_mousePush": 0.5,
    "mouseRadius": 0.5,
    "u_mouseRadius": 0.5,
    "contrast": 1.32,
    "u_contrast": 1.32,
    "saturation": 1,
    "u_saturation": 1,
    "exposure": 1,
    "u_exposure": 1,
    "ephemeralAmp": 0.1,
    "u_ephemeralAmp": 0.1,
    "lensScale": 4.5,
    "u_lensScale": 4.5,
    "lensSpacingX": 0.52,
    "u_lensSpacingX": 0.52,
    "lensSpacingY": 0.92,
    "u_lensSpacingY": 0.92,
    "bandAngle": -36,
    "u_bandAngle": -36,
    "lensRadius": 0.88,
    "u_lensRadius": 0.88,
    "dispersionStrength": 0.45,
    "u_dispersionStrength": 0.45,
    "edgeDisp": 1.8,
    "u_edgeDisp": 1.8,
    "juasEnabled": false,
    "u_juasEnabled": false
  }
};

function parseColorToVec4(input: string): [number, number, number, number] {
  const s = (input || "").trim();
  if (s.startsWith("#")) {
    let hex = s.slice(1);
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    if (hex.length === 6) {
      return [
        parseInt(hex.slice(0, 2), 16) / 255,
        parseInt(hex.slice(2, 4), 16) / 255,
        parseInt(hex.slice(4, 6), 16) / 255,
        1,
      ];
    }
  }
  const m = s.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (m) {
    return [
      Math.min(1, Math.max(0, parseFloat(m[1]) / 255)),
      Math.min(1, Math.max(0, parseFloat(m[2]) / 255)),
      Math.min(1, Math.max(0, parseFloat(m[3]) / 255)),
      m[4] !== undefined ? parseFloat(m[4]) : 1,
    ];
  }
  return [0.1, 0.4, 0.9, 1];
}

function hasActiveJuasPostFx(overrides: Record<string, unknown>): boolean {
  if (
    overrides.juasEnabled === true ||
    overrides.u_juasEnabled === true ||
    overrides.u_juasEnabled === 1
  ) {
    return true;
  }
  const zeroKeys = [
    "juasBloom",
    "juasChroma",
    "juasGrain",
    "juasVignette",
    "juasScanlines",
    "juasHalftone",
    "juasFrost",
    "juasSepia",
    "juasInvert",
    "juasPixelate",
    "juasKaleido",
    "juasRipple",
    "juasEdgeGlow",
    "juasPosterize",
    "juasSolarize",
    "juasDuotone",
    "juasThermal",
    "juasPrism",
    "juasExposure",
    "juasHueShift",
  ];
  for (const k of zeroKeys) {
    const v = overrides[k] ?? overrides["u_" + k];
    if (typeof v === "number" && Math.abs(v) > 0.005) return true;
  }
  const unitKeys = ["juasVibrance", "juasGamma"];
  for (const k of unitKeys) {
    const v = overrides[k] ?? overrides["u_" + k];
    if (typeof v === "number" && Math.abs(v - 1) > 0.005) return true;
  }
  return false;
}

export const ShaderGradientWebGL: React.FC<ShaderGradientWebGLProps> = ({
  preset = "preset1",
  paused = false,
  color1 = "#0a081c",
  color2 = "#4438ca",
  color3 = "#ec4899",
  color4 = "#ff8a4c",
  color5 = "#fff1d6",
  seed = 418,
  speed = 0.48,
  bandAngle = -18,
  fluteCurve = 0.95,
  lensSpacingX = 0.78,
  lensRadius = 0.88,
  dispersionStrength = 0.45,
  causticRim = 1.15,
  colorCount = 5,
  colorBack = "#000000",
  waveFreq = 2,
  waveAmplitude = 1,
  pleatHarmonics = 1,
  ridgeSharpness = 1,
  turbAmp = 0.5,
  warp = 0,
  bevelWidth = 1,
  silkSheen = 1,
  dispersion = 0,
  edges = false,
  grainEnabled = true,
  grainAmount = 0.28,
  scale = 1,
  rotation = 0,
  waveAngle = 0,
  offsetX = 0,
  offsetY = 0,
  distBias = 0,
  centerBiasX = 0,
  aspectStretch = 1,
  density = 1.6,
  waveFreqX = 1,
  waveFreqY = 1,
  angle1 = 0,
  angle2 = 0,
  length = 1.1,
  blur = 0,
  fadeIn = 1,
  fadeOut = 0.3,
  gradient = 0,
  turbFreq = 1,
  turbIter = 4,
  valleyDepth = 0,
  innerGlow = 0,
  mousePush = 0.5,
  mouseRadius = 0.5,
  contrast = 1,
  saturation = 1,
  exposure = 1,
  juasEnabled = false,
  juasTimeSpeed = 1,
  juasTimeOffset = 0,
  juasZoom = 1,
  juasRotate = 0,
  juasPanX = 0,
  juasPanY = 0,
  juasKaleido = 0,
  juasPolarWrap = 0,
  juasRippleAmp = 0,
  juasRippleFreq = 6,
  juasPixelate = 0,
  juasGlitch = 0,
  juasChromaSplit = 0.22,
  juasHalftone = 0,
  juasHalftonePitch = 3.5,
  juasScanlines = 0,
  juasGrain = 0.14,
  juasVignette = 0.28,
  juasBloom = 0.25,
  juasHueShift = 0,
  juasVibrance = 1.12,
  juasGamma = 1,
  juasPosterize = 0,
  className = "",
  style,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef<boolean>(paused);
  const wakeLoopRef = useRef<(() => void) | null>(null);
  const prevPresetRef = useRef<string>(preset);
  const prevPropsRef = useRef<Record<string, unknown> | null>(null);

  const uniformValuesRef = useRef<Record<string, unknown>>({
    ...DEFAULT_PROPS,
  });

  // Effect 1: Initialize WebGL2 pipeline once and read live values from uniformValuesRef
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const dummyTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, dummyTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 255])
    );

    const locCache = new Map<string, WebGLUniformLocation | null>();
    const getLoc = (name: string) => {
      if (locCache.has(name)) return locCache.get(name)!;
      const loc = gl.getUniformLocation(prog, name);
      locCache.set(name, loc);
      return loc;
    };

    let dpr = 1;
    const fitCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const deviceRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      const MAX_PIXELS = 320_000;
      const width = Math.max(1, rect.width || window.innerWidth || 960);
      const height = Math.max(1, rect.height || window.innerHeight || 540);
      const scale = Math.min(deviceRatio, Math.sqrt(MAX_PIXELS / (width * height)));
      const w = Math.max(1, Math.floor(width * scale));
      const h = Math.max(1, Math.floor(height * scale));
      dpr = scale;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    fitCanvas();
    const ro = new ResizeObserver(fitCanvas);
    ro.observe(canvas);

    let rafId = 0;
    let simTime = 1.6;
    let lastTs = performance.now();

    const drawCurrentFrame = (dt: number) => {
      const overrides = uniformValuesRef.current || {};
      const autoJuasOn = hasActiveJuasPostFx(overrides);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);

      for (const [uKey, defaultVal] of Object.entries(DEFAULT_SCALAR_UNIFORMS)) {
        const shortKey = uKey.startsWith("u_") ? uKey.slice(2) : uKey;
        const raw =
          overrides[shortKey] !== undefined ? overrides[shortKey] : overrides[uKey];
        let numVal = defaultVal;
        if (uKey === "u_juasEnabled" && autoJuasOn) {
          numVal = 1;
        } else if (typeof raw === "number" && Number.isFinite(raw)) {
          numVal = raw;
        } else if (typeof raw === "boolean") {
          numVal = raw ? 1 : 0;
        }
        const loc = getLoc(uKey);
        if (loc !== null) gl.uniform1f(loc, numVal);
      }

      for (const [uKey, defaultCss] of Object.entries(DEFAULT_COLOR_UNIFORMS)) {
        const shortKey = uKey.startsWith("u_") ? uKey.slice(2) : uKey;
        const raw =
          overrides[shortKey] !== undefined ? overrides[shortKey] : overrides[uKey];
        const [r, g, b, a] = parseColorToVec4(
          typeof raw === "string" ? raw : defaultCss
        );
        const loc = getLoc(uKey);
        if (loc !== null) gl.uniform4f(loc, r, g, b, a);
      }

      const paletteRaw = [
        typeof overrides.color1 === "string" ? overrides.color1 : DEFAULT_PALETTE_HEX[0],
        typeof overrides.color2 === "string" ? overrides.color2 : DEFAULT_PALETTE_HEX[1],
        typeof overrides.color3 === "string" ? overrides.color3 : DEFAULT_PALETTE_HEX[2],
        typeof overrides.color4 === "string" ? overrides.color4 : DEFAULT_PALETTE_HEX[3],
        typeof overrides.color5 === "string" ? overrides.color5 : DEFAULT_PALETTE_HEX[4],
      ];
      const lenLoc = getLoc("u_colors_length");
      if (lenLoc !== null) gl.uniform1i(lenLoc, paletteRaw.length);
      for (let i = 0; i < 8; i++) {
        const css = i < paletteRaw.length ? String(paletteRaw[i]) : "#000000";
        const [r, g, b, a] = parseColorToVec4(css);
        const itemLoc = getLoc(`u_colors[${i}]`);
        if (itemLoc !== null) gl.uniform4f(itemLoc, r, g, b, a);
      }

      const resLoc = getLoc("u_resolution");
      if (resLoc !== null) gl.uniform2f(resLoc, canvas.width, canvas.height);
      const timeLoc = getLoc("u_time");
      if (timeLoc !== null) gl.uniform1f(timeLoc, simTime);
      const dtLoc = getLoc("u_deltaTime");
      if (dtLoc !== null) gl.uniform1f(dtLoc, dt);
      const prLoc = getLoc("u_pixelRatio");
      if (prLoc !== null) gl.uniform1f(prLoc, dpr);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, dummyTex);
      const pushLoc = getLoc("u_push_buffer");
      if (pushLoc !== null) gl.uniform1i(pushLoc, 0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const renderLoop = (now: number) => {
      const dt = Math.min(Math.max((now - lastTs) * 0.001, 0.001), 0.08);
      lastTs = now;
      if (!pausedRef.current) {
        simTime += dt;
      }
      drawCurrentFrame(dt);
      rafId = requestAnimationFrame(renderLoop);
    };

    wakeLoopRef.current = () => {
      drawCurrentFrame(0.016);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      wakeLoopRef.current = null;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteTexture(dummyTex);
    };
  }, []);

  // Effect 2: Sync incoming Juas.dev COMPONENT PROPS changes in place and wake the GPU frame immediately
  useEffect(() => {
    pausedRef.current = Boolean(paused);

    if (preset && preset !== prevPresetRef.current && COMPONENT_PRESETS[preset]) {
      prevPresetRef.current = preset;
      const p = COMPONENT_PRESETS[preset];
      for (const [k, v] of Object.entries(p)) {
        uniformValuesRef.current[k] = v;
      }
    }

    const currentProps: Record<string, unknown> = {
      color1,
      color2,
      color3,
      color4,
      color5,
      seed,
      speed,
      bandAngle,
      fluteCurve,
      lensSpacingX,
      lensRadius,
      dispersionStrength,
      causticRim,
      colorCount,
      colorBack,
      waveFreq,
      waveAmplitude,
      pleatHarmonics,
      ridgeSharpness,
      turbAmp,
      warp,
      bevelWidth,
      silkSheen,
      dispersion,
      edges,
      grainEnabled,
      grainAmount,
      scale,
      rotation,
      waveAngle,
      offsetX,
      offsetY,
      distBias,
      centerBiasX,
      aspectStretch,
      density,
      waveFreqX,
      waveFreqY,
      angle1,
      angle2,
      length,
      blur,
      fadeIn,
      fadeOut,
      gradient,
      turbFreq,
      turbIter,
      valleyDepth,
      innerGlow,
      mousePush,
      mouseRadius,
      contrast,
      saturation,
      exposure,
      juasEnabled,
      juasTimeSpeed,
      juasTimeOffset,
      juasZoom,
      juasRotate,
      juasPanX,
      juasPanY,
      juasKaleido,
      juasPolarWrap,
      juasRippleAmp,
      juasRippleFreq,
      juasPixelate,
      juasGlitch,
      juasChromaSplit,
      juasHalftone,
      juasHalftonePitch,
      juasScanlines,
      juasGrain,
      juasVignette,
      juasBloom,
      juasHueShift,
      juasVibrance,
      juasGamma,
      juasPosterize,
    };

    const prev = prevPropsRef.current;
    for (const [k, v] of Object.entries(currentProps)) {
      if (v === undefined) continue;
      if (!prev || prev[k] !== v) {
        uniformValuesRef.current[k] = v;
        uniformValuesRef.current["u_" + k] = v;
        if (prev && k.startsWith("juas") && k !== "juasEnabled") {
          uniformValuesRef.current.juasEnabled = true;
          uniformValuesRef.current.u_juasEnabled = 1;
        }
      }
    }
    prevPropsRef.current = currentProps;
    wakeLoopRef.current?.();
  }, [
    preset,
    paused,
    color1,
    color2,
    color3,
    color4,
    color5,
    seed,
    speed,
    bandAngle,
    fluteCurve,
    lensSpacingX,
    lensRadius,
    dispersionStrength,
    causticRim,
    colorCount,
    colorBack,
    waveFreq,
    waveAmplitude,
    pleatHarmonics,
    ridgeSharpness,
    turbAmp,
    warp,
    bevelWidth,
    silkSheen,
    dispersion,
    edges,
    grainEnabled,
    grainAmount,
    scale,
    rotation,
    waveAngle,
    offsetX,
    offsetY,
    distBias,
    centerBiasX,
    aspectStretch,
    density,
    waveFreqX,
    waveFreqY,
    angle1,
    angle2,
    length,
    blur,
    fadeIn,
    fadeOut,
    gradient,
    turbFreq,
    turbIter,
    valleyDepth,
    innerGlow,
    mousePush,
    mouseRadius,
    contrast,
    saturation,
    exposure,
    juasEnabled,
    juasTimeSpeed,
    juasTimeOffset,
    juasZoom,
    juasRotate,
    juasPanX,
    juasPanY,
    juasKaleido,
    juasPolarWrap,
    juasRippleAmp,
    juasRippleFreq,
    juasPixelate,
    juasGlitch,
    juasChromaSplit,
    juasHalftone,
    juasHalftonePitch,
    juasScanlines,
    juasGrain,
    juasVignette,
    juasBloom,
    juasHueShift,
    juasVibrance,
    juasGamma,
    juasPosterize,
  ]);

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ width: "100%", height: "100%", ...style }}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

export default ShaderGradientWebGL;
