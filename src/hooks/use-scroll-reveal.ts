import { useEffect, useState } from "react";

export type AnimationType = "fade" | "slide-up" | "slide-left" | "slide-right" | "scale";

export function useScrollReveal(
  threshold = 0.1,
  animationType: AnimationType = "slide-up",
): [(node: HTMLElement | null) => void, boolean, AnimationType] {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold, rootMargin: "0px 0px -50px 0px" },
    );
    observer.observe(node);
    return () => observer.unobserve(node);
  }, [node, threshold]);

  return [setNode, isVisible, animationType];
}
