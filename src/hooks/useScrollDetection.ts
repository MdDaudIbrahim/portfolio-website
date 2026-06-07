import { useState, useEffect } from 'react';

interface ScrollState {
  scrolled: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

export const useScrollDetection = (threshold: number = 20): ScrollState => {
  const [scrollState, setScrollState] = useState<ScrollState>({
    scrolled: false,
    isMobile: false,
    isTablet: false,
    isDesktop: false
  });

  useEffect(() => {
    const updateScrollState = () => {
      const scrollY = window.scrollY;
      const windowWidth = window.innerWidth;
      
      setScrollState({
        scrolled: scrollY > threshold,
        isMobile: windowWidth < 768,
        isTablet: windowWidth >= 768 && windowWidth < 1024,
        isDesktop: windowWidth >= 1024
      });
    };

    // Initial check
    updateScrollState();

    // Add event listeners
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [threshold]);

  return scrollState;
};
