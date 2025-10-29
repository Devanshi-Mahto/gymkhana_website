// components/TechHexGrid.jsx
'use client';

import React, { useRef, useEffect } from 'react';

/**
 * TechHexGrid
 * Lightweight canvas-based animated hexagon/node network background.
 * Props:
 *  - density: number  (controls spacing; larger = more nodes) default 70
 *  - nodeSize: number (base radius) default 2
 *  - lineDistance: number (max distance to draw connecting line) default 60
 *  - colors: {bg, hex, node, line} optional
 */
export default function TechHexGrid({
  density = 70,
  nodeSize = 2,
  lineDistance = 60,
  colors = {
    bg: 'rgba(6,10,24,1)', // deep dark
    hex: 'rgba(99,102,241,0.08)', // purple-ish faint hex fill (rarely visible)
    node: ['#60a5fa', '#7c3aed', '#8b5cf6'], // node gradient colors
    line: 'rgba(99,102,241,0.18)', // purple-blue thin lines
  },
}) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const stateRef = useRef({
    nodes: [],
    width: 0,
    height: 0,
    t: 0,
    dpr: 1,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      const parent = canvas.parentElement || document.body;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      canvas.width = Math.max(200, Math.floor(rect.width * dpr));
      canvas.height = Math.max(200, Math.floor(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stateRef.current.width = rect.width;
      stateRef.current.height = rect.height;
      stateRef.current.dpr = dpr;
      buildNodes();
    };

    const buildNodes = () => {
      const { width, height } = stateRef.current;
      const spacing = Math.max(48, Math.min(100, density)); // px between centers
      const hexH = Math.sqrt(3) / 2 * spacing;
      const cols = Math.ceil(width / spacing) + 3;
      const rows = Math.ceil(height / hexH) + 3;

      const nodes = [];
      for (let r = -1; r < rows; r++) {
        for (let c = -1; c < cols; c++) {
          const offsetX = (r % 2) * (spacing / 2);
          const x = c * spacing + offsetX + (spacing / 2);
          const y = r * hexH + (spacing / 2);
          // randomize slightly
          const jitter = (Math.random() - 0.5) * (spacing * 0.12);
          nodes.push({
            x: x + jitter,
            y: y + jitter,
            baseSize: nodeSize + Math.random() * 1.8,
            phase: Math.random() * Math.PI * 2,
            colorIdx: Math.floor(Math.random() * colors.node.length),
          });
        }
      }
      stateRef.current.nodes = nodes;
    };

    // draw helpers
    const drawHexagon = (cx, cy, radius) => {
      const r = radius;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const theta = (Math.PI / 3) * i + Math.PI / 6;
        const xi = cx + r * Math.cos(theta);
        const yi = cy + r * Math.sin(theta);
        if (i === 0) ctx.moveTo(xi, yi);
        else ctx.lineTo(xi, yi);
      }
      ctx.closePath();
      ctx.fill();
    };

    const render = (now) => {
      const s = stateRef.current;
      s.t = now * 0.001;
      const nodes = s.nodes;
      const w = s.width;
      const h = s.height;
      // clear
      ctx.clearRect(0, 0, w, h);

      // background (solid + subtle radial vignette)
      ctx.fillStyle = colors.bg;
      ctx.fillRect(0, 0, w, h);

      // optional faint hex grid overlay: draw sparse hexes (low alpha)
      ctx.save();
      ctx.globalAlpha = 0.06;
      ctx.fillStyle = colors.hex;
      // draw just a few hexes for subtle texture
      for (let i = 0; i < nodes.length; i += Math.max(3, Math.floor(2000 / nodes.length))) {
        const n = nodes[i];
        drawHexagon(n.x, n.y, 22);
      }
      ctx.restore();

      // draw connecting lines
      ctx.save();
      ctx.strokeStyle = colors.line;
      ctx.lineWidth = 0.8;
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        // small local search on neighbors to reduce O(n^2) cost — consider grid indexing later
        for (let j = i + 1; j < Math.min(nodes.length, i + 40); j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < lineDistance) {
            const alpha = 1 - dist / lineDistance;
            ctx.globalAlpha = 0.08 * alpha;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      // draw nodes (pulsing)
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const pulse = 0.6 + Math.sin(s.t * 1.6 + n.phase) * 0.4; // pulsate
        const size = n.baseSize * (0.9 + pulse * 0.6);
        const color = colors.node[n.colorIdx] || colors.node[0];

        // radial gradient fill
        const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, Math.max(4, size * 6));
        g.addColorStop(0, color);
        g.addColorStop(0.5, color + '66');
        g.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(n.x, n.y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // continue
      rafRef.current = requestAnimationFrame(render);
    };

    // initial setup + listeners
    resize();
    window.addEventListener('resize', resize);
    rafRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [density, nodeSize, lineDistance, colors]);

  // wrapper style: pointer-events-none so it doesn't intercept clicks
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}
