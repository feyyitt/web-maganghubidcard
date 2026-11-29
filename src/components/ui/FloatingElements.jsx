import { useEffect, useState } from 'react';

export default function FloatingElements() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const elements = [
    { size: 200, x: '10%', y: '20%', delay: 0, opacity: 0.05 },
    { size: 150, x: '80%', y: '10%', delay: 2, opacity: 0.04 },
    { size: 100, x: '70%', y: '60%', delay: 4, opacity: 0.06 },
    { size: 250, x: '5%', y: '70%', delay: 1, opacity: 0.03 },
    { size: 80, x: '50%', y: '40%', delay: 3, opacity: 0.05 },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {elements.map((el, i) => (
        <div
          key={i}
          className="absolute rounded-full animate-float-slow"
          style={{
            width: el.size,
            height: el.size,
            left: el.x,
            top: el.y,
            background: `radial-gradient(circle, rgba(0, 212, 255, ${el.opacity}), transparent 70%)`,
            animationDelay: `${el.delay}s`,
          }}
        />
      ))}
      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />
    </div>
  );
}
