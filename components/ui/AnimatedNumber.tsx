"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

type Props = {
  value: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
};

export default function AnimatedNumber({
  value,
  suffix = "",
  prefix = "",
  duration = 1.6,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const shouldReduce = useReducedMotion();
  const [count, setCount] = useState(0);

  // 動きを減らす設定のときは、数えずに最後の値を出す（effect の中で setState しない）
  useEffect(() => {
    if (!isInView || shouldReduce) return;

    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * value));
      if (progress >= 1) clearInterval(timer);
    }, 16);

    return () => clearInterval(timer);
  }, [isInView, shouldReduce, value, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {(isInView && shouldReduce ? value : count).toLocaleString("ja-JP")}
      {suffix}
    </span>
  );
}
