import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export const FloatingBallsBackground = () => {
  const [balls, setBalls] = useState<Array<{ id: number; size: number; left: number; top: number; duration: number; delay: number }>>([]);

  useEffect(() => {
    const generateBalls = () => {
      const newBalls = [];
      for (let i = 0; i < 15; i++) {
        newBalls.push({
          id: i,
          size: Math.random() * 150 + 80, // 80-230px - even larger balls
          left: Math.random() * 100, // 0-100%
          top: Math.random() * 100, // 0-100%
          duration: Math.random() * 10 + 15, // 15-25s for varied speeds
          delay: Math.random() * 5, // 0-5s delay
        });
      }
      setBalls(newBalls);
    };

    generateBalls();
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {balls.map((ball) => (
        <motion.div
          key={ball.id}
          initial={{
            x: 0,
            y: 0,
            opacity: 0,
          }}
          animate={{
            x: [0, 30, -20, 40, -30, 0],
            y: [0, -40, -80, -60, -100, 0],
            opacity: [0, 0.7, 0.5, 0.8, 0.6, 0.7],
          }}
          transition={{
            duration: ball.duration,
            repeat: Infinity,
            ease: "easeInOut",
            delay: ball.delay,
          }}
          style={{
            position: 'absolute',
            width: `${ball.size}px`,
            height: `${ball.size}px`,
            left: `${ball.left}%`,
            top: `${ball.top}%`,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 30% 30%, rgba(255, 215, 0, 0.5), rgba(245, 158, 11, 0.3))',
            boxShadow: '0 0 60px rgba(255, 215, 0, 0.6), 0 0 100px rgba(255, 215, 0, 0.4)',
            filter: 'blur(2px)',
          }}
        />
      ))}
    </div>
  );
};
