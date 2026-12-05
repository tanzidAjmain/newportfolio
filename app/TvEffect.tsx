"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const vertexShader = `
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uScroll;

  float roundedBox(vec2 p, vec2 halfSize, float radius) {
    vec2 q = abs(p) - halfSize + radius;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  }

  void main() {
    vec2 px = gl_FragCoord.xy;
    vec2 halfSize = uResolution * 0.5 - vec2(8.0);
    float d = roundedBox(px - uResolution * 0.5, halfSize, 28.0);
    float edge = exp(-abs(d) / 18.0);

    vec2 cornerPosition = abs((px - uResolution * 0.5) / halfSize);
    float corner = smoothstep(0.38, 0.96, cornerPosition.x * cornerPosition.y);
    float glint = pow(corner, 2.2) * (0.72 + 0.28 * sin(uTime * 0.7 + px.x * 0.012 + px.y * 0.009));
    float intensity = clamp(1.0 + uScroll * 2.0, 0.85, 1.55);

    float red = exp(-abs(d - 2.5) / 2.4);
    float blue = exp(-abs(d + 2.5) / 2.4);
    vec3 color = vec3(0.0);
    color.r += red * edge * (0.16 + corner * 0.9) * intensity;
    color.b += blue * edge * (0.2 + corner * 1.1) * intensity;
    color.g += edge * (0.035 + glint * 0.46) * intensity;
    color += vec3(1.0) * glint * exp(-abs(d) / 5.0) * 0.28 * intensity;

    float alpha = clamp((edge * (0.10 + corner * 0.55) + glint * 0.4) * intensity, 0.0, 0.92);
    float sweepTime = mod(uTime, 6.0);
    float sweep = 1.0 - smoothstep(0.45, 0.6, sweepTime);
    float sweepY = sweepTime / 0.45 * uResolution.y;
    float scanline = exp(-abs(px.y - sweepY) / 2.5) * sweep;
    float companionLength = 1.0 - smoothstep(0.34, 0.38, abs(px.x / uResolution.x - 0.5));
    float companion = exp(-abs(px.y - sweepY + 12.0) / 1.0) * sweep * companionLength;
    color += vec3(0.35, 0.8, 1.0) * scanline * 0.7;
    color += vec3(0.35, 0.8, 1.0) * companion * 0.28;
    alpha = max(alpha, scanline * 0.38);
    alpha = max(alpha, companion * 0.16);
    gl_FragColor = vec4(color, alpha);
  }
`;

export default function TvEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    const material = new THREE.ShaderMaterial({
      uniforms: { uResolution: { value: new THREE.Vector2() }, uTime: { value: 0 }, uScroll: { value: 0 } },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const geometry = new THREE.PlaneGeometry(2, 2);
    scene.add(new THREE.Mesh(geometry, material));
    let scrollTarget = 0;
    let scrollTimeout: number;
    let previousFrame = performance.now();

    const resize = () => {
      const width = window.visualViewport?.width ?? window.innerWidth;
      const height = window.visualViewport?.height ?? window.innerHeight;
      renderer.setSize(width, height);
      renderer.getDrawingBufferSize(material.uniforms.uResolution.value);
    };
    resize();

    const start = performance.now();
    const updateScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      scrollTarget = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      canvas.parentElement?.style.setProperty("--scroll-energy", String(Math.min(1, Math.abs(scrollTarget) * 2 + (window.scrollY > 0 ? 0.15 : 0))));
      window.clearTimeout(scrollTimeout);
      scrollTimeout = window.setTimeout(() => { scrollTarget = 0; }, 120);
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    renderer.setAnimationLoop(() => {
      const now = performance.now();
      const delta = (now - previousFrame) / 1000;
      previousFrame = now;
      material.uniforms.uTime.value = (now - start) / 1000;
      const currentScroll = material.uniforms.uScroll.value;
      material.uniforms.uScroll.value += (scrollTarget - currentScroll) * (1 - Math.exp(-3 * delta));
      renderer.render(scene, camera);
    });
    window.addEventListener("resize", resize);
    window.visualViewport?.addEventListener("resize", resize);
    window.visualViewport?.addEventListener("scroll", resize);

    return () => {
      window.removeEventListener("resize", resize);
      window.visualViewport?.removeEventListener("resize", resize);
      window.visualViewport?.removeEventListener("scroll", resize);
      window.removeEventListener("scroll", updateScroll);
      window.clearTimeout(scrollTimeout);
      renderer.setAnimationLoop(null);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div aria-hidden="true" className="tv-effect">
      <div className="crt-overlay" />
      <div className="tv-lens" />
      <canvas ref={canvasRef} />
    </div>
  );
}
