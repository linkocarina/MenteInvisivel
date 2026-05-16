import { motion } from 'framer-motion';

export default function CtaButton({ children, onClick, className = '', size = 'lg' }) {
  const sizes = {
    lg: 'px-8 py-4 text-lg',
    md: 'px-6 py-3 text-base',
  };

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.98 }}
      className={`cta-glow rounded-full bg-orange font-semibold text-cream shadow-lg shadow-orange/30 ${sizes[size]} ${className}`}
    >
      {children}
    </motion.button>
  );
}
