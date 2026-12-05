"use client";

import { useEffect, useRef } from "react";

interface AgentOrbProps {
  /** 0 = idle, 1 = fully active (thinking / speaking / loud voice). */
  energy: number;
  className?: string;
}

const VERTEX_SHADER = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

// Blue glass sphere holding a slow liquid band, lit from the
// top-left, with a blue rim and soft outer bloom. uEnergy speeds the liquid
// up and lifts the glow.
const FRAGMENT_SHADER = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uEnergy;

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / min(uRes.x, uRes.y);
  float r = length(uv);
  float R = 0.78;

  if (r > R) {
    float glow = exp(-8.0 * (r - R)) * (0.22 + 0.35 * uEnergy);
    gl_FragColor = vec4(vec3(0.0, 0.16, 0.9) * glow, glow);
    return;
  }

  vec2 p = uv / R;
  float z = sqrt(max(1.0 - dot(p, p), 0.0));
  vec3 n = vec3(p, z);
  float t = uTime * (0.4 + uEnergy * 1.4);

  float wave = 0.14 * sin(p.x * 2.6 + t * 1.3)
             + 0.05 * sin(p.x * 5.5 - t * 2.0)
             + 0.10 * uEnergy * sin(p.x * 9.0 + t * 3.2);

  vec3 deep = vec3(0.0, 0.01, 0.07);
  vec3 blue = vec3(0.0, 0.125, 0.843);
  vec3 cyan = vec3(0.32, 0.78, 1.0);

  vec3 col = mix(deep, blue, smoothstep(-1.1, 0.7, p.y));
  float liquid = 1.0 - smoothstep(-0.04, 0.22, p.y - wave);
  col = mix(col, cyan, liquid * smoothstep(-0.95, 0.05, p.y) * 0.75);

  float crest = exp(-abs(p.y - wave) * 26.0);
  col += vec3(0.6, 0.75, 1.0) * crest * (0.45 + 0.4 * uEnergy);

  vec3 L = normalize(vec3(-0.45, 0.6, 0.7));
  col *= 0.3 + 0.9 * clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 28.0);
  col += vec3(spec * 0.4);
  col += vec3(0.15, 0.35, 1.0) * pow(1.0 - z, 3.0) * 0.9;
  col *= mix(0.3, 1.0, smoothstep(-1.0, -0.15, p.y));

  float edge = smoothstep(R, R - 0.012, r);
  gl_FragColor = vec4(col * edge, edge);
}
`;

const MAX_DPR = 2;

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/**
 * WebGL liquid orb for the agent. Falls back to a CSS gradient sphere when
 * WebGL is unavailable, and renders a single still frame for reduced motion.
 */
export default function AgentOrb({ energy, className = "" }: AgentOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const energyRef = useRef(energy);

  useEffect(() => {
    energyRef.current = energy;
  }, [energy]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: true });
    const program = gl ? createProgram(gl) : null;
    if (!gl || !program) {
      canvas.style.display = "none";
      if (fallbackRef.current) fallbackRef.current.style.display = "block";
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.useProgram(program);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uEnergy = gl.getUniformLocation(program, "uEnergy");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const { clientWidth, clientHeight } = canvas;
      canvas.width = Math.max(1, Math.round(clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let smoothed = energyRef.current;
    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      smoothed += (energyRef.current - smoothed) * 0.08;
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform1f(uEnergy, smoothed);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduceMotion) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div className={`relative ${className}`} aria-hidden>
      <canvas ref={canvasRef} className="h-full w-full" />
      <div
        ref={fallbackRef}
        className="absolute inset-[11%] hidden rounded-full bg-[radial-gradient(circle_at_35%_30%,#7da3f6_0%,#0020d7_45%,#000418_100%)] shadow-[0_0_40px_rgba(0,32,215,0.4)]"
      />
    </div>
  );
}
