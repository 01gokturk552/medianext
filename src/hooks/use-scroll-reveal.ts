import { useEffect, useRef, useState } from "react";

export type AnimationType = "fade" | "slide-up" | "slide-left" | "slide-right" | "scale";

export function useScrollReveal(
  threshold = 0.1,
  animationType: AnimationType = "slide-up"
) {
  const ref = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold, rootMargin: "0px 0px -50px 0px" },
    );
    const current = ref.current;
    if (current) observer.observe(current);
    return () => {
      if (current) observer.unobserve(current);
    };
  }, [threshold]);

  return { ref, isVisible, animationType };
}
