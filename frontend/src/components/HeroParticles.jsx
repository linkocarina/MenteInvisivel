import { motion } from 'framer-motion';

const BOTANICALS = [
  { emoji: '🌿', left: '8%', delay: 0, duration: 14 },
  { emoji: '☕', left: '22%', delay: 2, duration: 16 },
  { emoji: '🍃', left: '38%', delay: 1, duration: 13 },
  { emoji: '💜', left: '55%', delay: 3, duration: 15 },
  { emoji: '🟤', left: '72%', delay: 0.5, duration: 17 },
  { emoji: '🌱', left: '88%', delay: 1.5, duration: 14 },
  { emoji: '🍊', left: '15%', delay: 4, duration: 18 },
  { emoji: '🫖', left: '65%', delay: 2.5, duration: 16 },
];

export default function HeroParticles() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {BOTANICALS.map((p, i) => (
        <motion.span
          key={i}
          className="absolute bottom-0 text-2xl opacity-30 md:text-3xl"
          style={{ left: p.left }}
          initial={{ y: '110vh', opacity: 0, rotate: 0 }}
          animate={{
            y: '-20vh',
            opacity: [0, 0.35, 0.35, 0],
            rotate: [0, 15, -10, 5],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          {p.emoji}
        </motion.span>
      ))}
    </div>
  );
}
