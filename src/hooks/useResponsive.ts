import { useViewportSize } from '@mantine/hooks';

export function useResponsive() {
  const { width } = useViewportSize();
  
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;
  
  return {
    width,
    isMobile,
    isTablet,
    isDesktop,
  };
}
