import React from 'react';
import { motion } from 'framer-motion';

const AudioWave = ({ color = 'var(--primary)', size = 'md' }) => {
  const bars = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  
  const h = size === 'lg' ? 60 : size === 'md' ? 40 : 20;
  const w = size === 'lg' ? 4 : size === 'md' ? 3 : 2;
  const gap = size === 'lg' ? 4 : size === 'md' ? 3 : 2;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: `${gap}px`, height: `${h}px` }}>
      {bars.map((bar, i) => (
        <motion.div
          key={i}
          animate={{
            height: [
              `${h * 0.2}px`, 
              `${h * (0.3 + Math.random() * 0.7)}px`, 
              `${h * 0.2}px`
            ],
          }}
          transition={{
            duration: 0.8 + Math.random() * 0.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            width: `${w}px`,
            background: color,
            borderRadius: '99px',
            boxShadow: `0 0 10px ${color}`
          }}
        />
      ))}
    </div>
  );
};

export default AudioWave;
