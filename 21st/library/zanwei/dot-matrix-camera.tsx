"use client";

import React, { useEffect, useRef, useState } from "react";

// Ported to React from https://github.com/zanwei/dot-matrix-camera (MIT, (c) 2024 Zanwei Guo)

const fragmentShader = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTexture;
uniform float uDensity;
uniform float uDotSize;
uniform float uDotSpacing;
uniform vec3 uDotColor;
uniform float uGamma;
uniform float uBrightnessMin;
uniform float uBrightnessMax;
uniform float uContrast;
uniform float uThreshold;
uniform vec2 uResolution;
uniform float uGlowRadius;
uniform float uGlowIntensity;
uniform float uColorDodgeBlend;

// 改进发光效果的辅助函数
float createGlow(float dist, float brightness, float radius, float intensity) {
    // 使用更平滑的发光衰减
    float falloff = smoothstep(radius, 0.0, dist);

    // 使用指数函数增强发光效果
    float glow = pow(falloff, 2.0) * intensity;

    // 使用亮度的平方来增强高亮部分的发光
    float brightnessFactor = pow(brightness, 2.0);

    // 组合所有效果
    return glow * brightnessFactor;
}

// 改进的 Color dodge 混合模式
vec3 colorDodge(vec3 base, vec3 blend) {
    vec3 result = base / (1.0 - blend);
    return min(result, vec3(1.0)); // 防止过度曝光
}

float getBrightness(vec3 color) {
    // Basic brightness calculation
    float brightness = dot(color, vec3(0.299, 0.587, 0.114));

    // Apply adjustable gamma
    brightness = pow(brightness, uGamma);

    // Adjustable S-curve
    brightness = smoothstep(uBrightnessMin, uBrightnessMax, brightness);

    return brightness;
}

void main() {
    // Calculate grid using dot spacing
    float gridSize = uDensity / uDotSpacing;
    vec2 cells = floor(vUv * gridSize);
    vec2 center = (cells + 0.5) / gridSize;

    // Sample surrounding pixels for detail enhancement
    float offset = 1.0 / gridSize;
    vec4 color = texture2D(uTexture, center);
    vec4 colorLeft = texture2D(uTexture, center - vec2(offset, 0.0));
    vec4 colorRight = texture2D(uTexture, center + vec2(offset, 0.0));
    vec4 colorUp = texture2D(uTexture, center - vec2(0.0, offset));
    vec4 colorDown = texture2D(uTexture, center + vec2(0.0, offset));

    // Calculate brightness difference with surrounding pixels
    float brightness = getBrightness(color.rgb);
    float brightnessDiff = abs(brightness - getBrightness(colorLeft.rgb)) +
                          abs(brightness - getBrightness(colorRight.rgb)) +
                          abs(brightness - getBrightness(colorUp.rgb)) +
                          abs(brightness - getBrightness(colorDown.rgb));

    // Enhance details
    brightness = mix(brightness, 1.0, brightnessDiff * 0.5);

    // Calculate dot position with aspect ratio correction
    vec2 cellUv = fract(vUv * gridSize) - 0.5;
    vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
    cellUv *= aspect;
    float dist = length(cellUv * 2.0);

    // Use dot size parameter
    float fixedRadius = (uDotSize / uDotSpacing) * 0.5;

    // Use adjustable contrast and threshold
    float threshold = uThreshold;
    float contrast = uContrast;

    // Apply contrast and threshold
    brightness = (brightness - threshold) * contrast + threshold;
    brightness = clamp(brightness, 0.0, 1.0);

    // Create base dot
    float dot = 1.0 - smoothstep(fixedRadius - 0.01, fixedRadius, dist);

    // 创建多层发光效果
    float glowRadius = fixedRadius * uGlowRadius;
    float glowIntensity = uGlowIntensity;

    // 内层发光
    float innerGlow = createGlow(dist, brightness, glowRadius * 0.7, glowIntensity);
    // 外层发光
    float outerGlow = createGlow(dist, brightness, glowRadius, glowIntensity * 0.5);

    // 组合发光效果
    float glow = innerGlow + outerGlow;

    // 使用平滑的混合
    vec3 finalColor = uDotColor;
    float finalOpacity = dot + glow * (1.0 - dot);

    // 改进的颜色混合
    vec3 glowColor = uDotColor * (brightness + glow * 0.5);
    float blendFactor = smoothstep(0.0, 1.0, brightness * uColorDodgeBlend);
    finalColor = mix(finalColor, colorDodge(finalColor, glowColor), blendFactor);

    // 添加额外的亮度提升
    finalColor *= 1.0 + glow * brightness * 0.5;

    // 使用平滑的阈值过渡
    float visibilityFactor = smoothstep(threshold - 0.1, threshold + 0.1, brightness);

    // 输出最终颜色
    gl_FragColor = vec4(finalColor, finalOpacity * visibilityFactor);
}`;

const vertexShader = `
attribute vec2 position;
varying vec2 vUv;
void main() {
    // Flip X and Y axis to implement 180 degree rotation
    vUv = vec2(1.0 - (position.x * 0.5 + 0.5), 1.0 - (position.y * 0.5 + 0.5));
    gl_Position = vec4(position, 0.0, 1.0);
}`;

export interface DotMatrixCameraProps {
  className?: string;
  style?: React.CSSProperties;
  /** Show the interactive control panel. */
  showControls?: boolean;
  /** Matrix density (overall resolution) in px. */
  density?: number;
  minDensity?: number;
  maxDensity?: number;
  stepDensity?: number;
  /** Individual dot size in px. */
  dotSize?: number;
  /** Space between dots in px. */
  dotSpacing?: number;
  /** Dot color as a hex string. */
  dotColor?: string;
  gamma?: number;
  brightnessMin?: number;
  brightnessMax?: number;
  contrast?: number;
  threshold?: number;
  glowRadius?: number;
  glowIntensity?: number;
  colorDodgeBlend?: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const r = parseInt(h.substr(0, 2), 16) / 255;
  const g = parseInt(h.substr(2, 2), 16) / 255;
  const b = parseInt(h.substr(4, 2), 16) / 255;
  return [r, g, b];
}

export default function DotMatrixCamera({
  className,
  style,
  showControls = true,
  density: densityProp = 1200,
  minDensity: minDensityProp = 8,
  maxDensity: maxDensityProp = 1440,
  stepDensity: stepDensityProp = 8,
  dotSize: dotSizeProp = 16,
  dotSpacing: dotSpacingProp = 16,
  dotColor: dotColorProp = "#ffffff",
  gamma: gammaProp = 0.4,
  brightnessMin: brightnessMinProp = 0.7,
  brightnessMax: brightnessMaxProp = 0.9,
  contrast: contrastProp = 1.5,
  threshold: thresholdProp = 0.2,
  glowRadius: glowRadiusProp = 1.5,
  glowIntensity: glowIntensityProp = 2.0,
  colorDodgeBlend: colorDodgeBlendProp = 0.5,
}: DotMatrixCameraProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);
  const programRef = useRef<WebGLProgram | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const textureRef = useRef<WebGLTexture | null>(null);
  const rafRef = useRef<number>(0);

  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [density, setDensity] = useState(densityProp);
  const [minDensity, setMinDensity] = useState(minDensityProp);
  const [maxDensity, setMaxDensity] = useState(maxDensityProp);
  const [stepDensity, setStepDensity] = useState(stepDensityProp);
  const [dotSize, setDotSize] = useState(dotSizeProp);
  const [dotSpacing, setDotSpacing] = useState(dotSpacingProp);
  const [dotColor, setDotColor] = useState(dotColorProp);
  const [gamma, setGamma] = useState(gammaProp);
  const [brightnessMin, setBrightnessMin] = useState(brightnessMinProp);
  const [brightnessMax, setBrightnessMax] = useState(brightnessMaxProp);
  const [contrast, setContrast] = useState(contrastProp);
  const [threshold, setThreshold] = useState(thresholdProp);
  const [glowRadius, setGlowRadius] = useState(glowRadiusProp);
  const [glowIntensity, setGlowIntensity] = useState(glowIntensityProp);
  const [colorDodgeBlend, setColorDodgeBlend] = useState(colorDodgeBlendProp);

  // Init WebGL + camera once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl");
    if (!gl) {
      setError("WebGL is not supported in this browser.");
      return;
    }
    glRef.current = gl;
    gl.clearColor(0.0, 0.0, 0.0, 1.0);

    // Enable blending
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    // Create shader program
    const vs = gl.createShader(gl.VERTEX_SHADER)!;
    gl.shaderSource(vs, vertexShader);
    gl.compileShader(vs);
    const fs = gl.createShader(gl.FRAGMENT_SHADER)!;
    gl.shaderSource(fs, fragmentShader);
    gl.compileShader(fs);
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);
    programRef.current = program;

    // Set vertex data
    const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    const positionLocation = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    let stream: MediaStream | null = null;
    let cancelled = false;

    const video = document.createElement("video");
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    videoRef.current = video;

    function resizeCanvas() {
      const gl = glRef.current;
      const canvas = canvasRef.current;
      const container = containerRef.current;
      const video = videoRef.current;
      if (!gl || !canvas || !container) return;

      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      let canvasWidth = cw;
      let canvasHeight = ch;

      if (video && video.videoWidth && video.videoHeight) {
        const videoAspect = video.videoWidth / video.videoHeight;
        const windowAspect = cw / ch;
        if (windowAspect > videoAspect) {
          canvasWidth = canvasHeight * videoAspect;
        } else {
          canvasHeight = canvasWidth / videoAspect;
        }
      }

      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      gl.viewport(0, 0, canvasWidth, canvasHeight);
      if (programRef.current) {
        gl.uniform2f(
          gl.getUniformLocation(programRef.current, "uResolution"),
          canvasWidth,
          canvasHeight,
        );
      }
    }

    function render() {
      const gl = glRef.current;
      const video = videoRef.current;
      if (!gl || !video) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (textureRef.current && video.readyState >= 2) {
        gl.bindTexture(gl.TEXTURE_2D, textureRef.current);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          video,
        );
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      rafRef.current = requestAnimationFrame(render);
    }

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1920 },
            height: { ideal: 1080 },
            facingMode: "user",
            frameRate: { ideal: 30 },
          },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        video.srcObject = stream;
        await video.play();

        video.addEventListener("loadedmetadata", resizeCanvas);

        const texture = gl.createTexture();
        textureRef.current = texture;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        // Use NEAREST filtering for sharper dot matrix effect
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        resizeCanvas();
        setReady(true);
        render();
      } catch (err) {
        console.error("Camera access failed:", err);
        setError(
          "Camera access failed. Allow camera access to use the effect.",
        );
      }
    })();

    const ro = new ResizeObserver(resizeCanvas);
    if (containerRef.current) ro.observe(containerRef.current);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Push uniform values whenever a control changes
  useEffect(() => {
    const gl = glRef.current;
    const program = programRef.current;
    if (!gl || !program) return;
    gl.useProgram(program);
    const set1 = (name: string, v: number) =>
      gl.uniform1f(gl.getUniformLocation(program, name), v);
    set1("uDensity", density);
    set1("uDotSize", dotSize);
    set1("uDotSpacing", dotSpacing);
    const [r, g, b] = hexToRgb(dotColor);
    gl.uniform3f(gl.getUniformLocation(program, "uDotColor"), r, g, b);
    set1("uGamma", gamma);
    set1("uBrightnessMin", brightnessMin);
    set1("uBrightnessMax", brightnessMax);
    set1("uContrast", contrast);
    set1("uThreshold", threshold);
    set1("uGlowRadius", glowRadius);
    set1("uGlowIntensity", glowIntensity);
    set1("uColorDodgeBlend", colorDodgeBlend);
  }, [
    ready,
    density,
    dotSize,
    dotSpacing,
    dotColor,
    gamma,
    brightnessMin,
    brightnessMax,
    contrast,
    threshold,
    glowRadius,
    glowIntensity,
    colorDodgeBlend,
  ]);

  const gridSize = Math.floor(density / dotSpacing);

  const numberField: React.CSSProperties = {
    width: 80,
    background: "rgba(255,255,255,0.1)",
    border: "1px solid rgba(255,255,255,0.3)",
    color: "white",
    padding: 4,
    borderRadius: 4,
    boxSizing: "border-box",
  };

  const rowStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 6,
  };

  const subLabel: React.CSSProperties = { fontSize: 12, opacity: 0.8 };

  const NumRow = ({
    label,
    value,
    onChange,
    min,
    max,
    step,
  }: {
    label: string;
    value: number;
    onChange: (v: number) => void;
    min?: number;
    max?: number;
    step?: number;
  }) => (
    <div style={rowStyle}>
      <span style={subLabel}>{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={numberField}
      />
    </div>
  );

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: "#000",
        overflow: "hidden",
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          maxWidth: "100%",
          maxHeight: "100%",
          objectFit: "cover",
        }}
      />

      {error && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            color: "rgba(255,255,255,0.7)",
            fontSize: 15,
            textAlign: "center",
            fontFamily:
              "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          }}
        >
          {error}
        </div>
      )}

      {showControls && (
        <div
          style={{
            position: "absolute",
            top: 20,
            right: 20,
            background: "rgba(0,0,0,0.7)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            padding: 20,
            borderRadius: 8,
            color: "white",
            width: 300,
            fontFamily:
              "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div style={{ marginBottom: 15 }}>
            <label style={{ display: "block", marginBottom: 8, fontSize: 14 }}>
              Matrix Density
            </label>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                type="range"
                min={minDensity}
                max={maxDensity}
                step={stepDensity}
                value={density}
                onChange={(e) => setDensity(parseInt(e.target.value))}
                style={{ width: 160 }}
              />
              <span style={{ fontSize: 13, whiteSpace: "nowrap" }}>
                {gridSize} x {gridSize} ({density}px)
              </span>
            </div>
            <div style={{ marginLeft: 20, marginTop: 8 }}>
              <NumRow
                label="Min Value (px)"
                value={minDensity}
                min={1}
                max={1440}
                step={1}
                onChange={setMinDensity}
              />
              <NumRow
                label="Max Value (px)"
                value={maxDensity}
                min={1}
                max={1920}
                step={1}
                onChange={setMaxDensity}
              />
              <NumRow
                label="Step Value (px)"
                value={stepDensity}
                min={1}
                max={32}
                step={1}
                onChange={setStepDensity}
              />
            </div>
          </div>

          <div style={{ marginBottom: 15 }}>
            <label style={{ display: "block", marginBottom: 8, fontSize: 14 }}>
              Dot Settings
            </label>
            <div style={{ marginLeft: 20 }}>
              <NumRow
                label="Dot Size (px)"
                value={dotSize}
                min={1}
                max={32}
                step={1}
                onChange={setDotSize}
              />
              <NumRow
                label="Dot Spacing (px)"
                value={dotSpacing}
                min={1}
                max={32}
                step={1}
                onChange={setDotSpacing}
              />
            </div>
          </div>

          <div style={{ marginBottom: 15 }}>
            <label style={{ display: "block", marginBottom: 8, fontSize: 14 }}>
              Dot Color
            </label>
            <input
              type="color"
              value={dotColor}
              onChange={(e) => setDotColor(e.target.value)}
              style={{
                width: 48,
                height: 28,
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            />
          </div>

          <div style={{ marginBottom: 15 }}>
            <label style={{ display: "block", marginBottom: 8, fontSize: 14 }}>
              Brightness Settings
            </label>
            <div style={{ marginLeft: 20 }}>
              <NumRow
                label="Gamma Value"
                value={gamma}
                min={0.1}
                max={2.0}
                step={0.1}
                onChange={setGamma}
              />
              <NumRow
                label="Brightness Range (Min)"
                value={brightnessMin}
                min={0}
                max={1}
                step={0.1}
                onChange={setBrightnessMin}
              />
              <NumRow
                label="Brightness Range (Max)"
                value={brightnessMax}
                min={0}
                max={1}
                step={0.1}
                onChange={setBrightnessMax}
              />
              <NumRow
                label="Contrast"
                value={contrast}
                min={0.1}
                max={5.0}
                step={0.1}
                onChange={setContrast}
              />
              <NumRow
                label="Threshold"
                value={threshold}
                min={0}
                max={1}
                step={0.05}
                onChange={setThreshold}
              />
            </div>
          </div>

          <div>
            <label style={{ display: "block", marginBottom: 8, fontSize: 14 }}>
              Glow Settings
            </label>
            <div style={{ marginLeft: 20 }}>
              <NumRow
                label="Glow Radius"
                value={glowRadius}
                min={1.0}
                max={3.0}
                step={0.1}
                onChange={setGlowRadius}
              />
              <NumRow
                label="Glow Intensity"
                value={glowIntensity}
                min={0}
                max={5.0}
                step={0.1}
                onChange={setGlowIntensity}
              />
              <NumRow
                label="Color Dodge Blend"
                value={colorDodgeBlend}
                min={0}
                max={1}
                step={0.1}
                onChange={setColorDodgeBlend}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
