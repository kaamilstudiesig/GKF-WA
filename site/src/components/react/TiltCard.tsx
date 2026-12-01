import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

// 3D tilt that follows the pointer, with a soft spotlight.
export default function TiltCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0.5), y = useMotionValue(0.5);
  const rx = useSpring(useTransform(y, [0, 1], [7, -7]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(x, [0, 1], [-9, 9]), { stiffness: 200, damping: 20 });
  const bg = useTransform([x, y] as any, ([a, b]: number[]) => `radial-gradient(420px circle at ${a * 100}% ${b * 100}%, var(--primary-tint), transparent 60%)`);
  const move = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width); y.set((e.clientY - r.top) / r.height);
  };
  const leave = () => { x.set(0.5); y.set(0.5); };
  return (
    <div style={{ perspective: 1000 }} className={className}>
      <motion.div ref={ref} onPointerMove={reduce ? undefined : move} onPointerLeave={leave}
        style={{ rotateX: reduce ? 0 : rx, rotateY: reduce ? 0 : ry, transformStyle: 'preserve-3d' }}
        className="card relative overflow-hidden">
        <motion.div className="pointer-events-none absolute inset-0" style={{ background: bg }} aria-hidden="true" />
        <div className="relative">{children}</div>
      </motion.div>
    </div>
  );
}
