import React, { forwardRef } from 'react';
import { motion } from 'framer-motion';

const pageVariants = {
  initial: { opacity: 0, y: 18, scale: 0.98, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -12, scale: 0.98, filter: 'blur(4px)' },
};

const pageTransition = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 25,
  mass: 0.8,
};

interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

const PageTransition = forwardRef<HTMLDivElement, PageTransitionProps>(({ children, className = '' }, ref) => (
  <motion.div
    ref={ref}
    variants={pageVariants}
    initial="initial"
    animate="animate"
    exit="exit"
    transition={pageTransition}
    className={className}
  >
    {children}
  </motion.div>
));
PageTransition.displayName = 'PageTransition';

export default PageTransition;
