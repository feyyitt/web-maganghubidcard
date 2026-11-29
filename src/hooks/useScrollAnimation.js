import { useState } from 'react';

export default function useScrollAnimation() {
  const [visibleElements, setVisibleElements] = useState(new Set());

  const observerCallback = (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setVisibleElements(prev => new Set([...prev, entry.target.id]));
      }
    });
  };

  const registerRef = (el) => {
    if (!el) return;
    const observer = new IntersectionObserver(observerCallback, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px',
    });
    observer.observe(el);
    return () => observer.unobserve(el);
  };

  return { visibleElements, registerRef };
}
