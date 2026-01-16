/**
 * Hooks e utilitários para Responsividade
 */

import { useEffect, useState } from 'react';

/**
 * useMediaQuery - Hook para media queries
 * 
 * Uso:
 * const isMobile = useMediaQuery('(max-width: 640px)');
 * if (isMobile) return <MobileView />;
 * return <DesktopView />;
 */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);
  const [hasWindow, setHasWindow] = useState(false);

  useEffect(() => {
    setHasWindow(typeof window !== 'undefined');
  }, []);

  useEffect(() => {
    if (!hasWindow) return;

    const mediaQuery = window.matchMedia(query);
    setMatches(mediaQuery.matches);

    const handleChange = (e) => setMatches(e.matches);
    mediaQuery.addEventListener('change', handleChange);

    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [hasWindow, query]);

  return matches;
}

/**
 * useResponsive - Hook para verificar breakpoints
 * 
 * Uso:
 * const { isMobile, isTablet, isDesktop } = useResponsive();
 */
export function useResponsive() {
  const isMobile = useMediaQuery('(max-width: 640px)');
  const isTablet = useMediaQuery('(min-width: 641px) and (max-width: 1024px)');
  const isDesktop = useMediaQuery('(min-width: 1025px)');
  const isSmall = useMediaQuery('(min-width: 640px)');
  const isMedium = useMediaQuery('(min-width: 768px)');
  const isLarge = useMediaQuery('(min-width: 1024px)');
  const isXLarge = useMediaQuery('(min-width: 1280px)');

  return {
    isMobile,
    isTablet,
    isDesktop,
    isSmall,
    isMedium,
    isLarge,
    isXLarge,
    isSmallScreen: isMobile,
    isMediumScreen: isTablet,
    isLargeScreen: isDesktop
  };
}

/**
 * useWindowSize - Hook para tamanho da janela
 * 
 * Uso:
 * const { width, height } = useWindowSize();
 */
export function useWindowSize() {
  const [size, setSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleResize = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
}

/**
 * useOrientation - Hook para orientação do dispositivo
 * 
 * Uso:
 * const orientation = useOrientation();
 * if (orientation === 'portrait') { ... }
 */
export function useOrientation() {
  const isPortrait = useMediaQuery('(orientation: portrait)');
  const isLandscape = useMediaQuery('(orientation: landscape)');

  return {
    isPortrait,
    isLandscape,
    orientation: isPortrait ? 'portrait' : 'landscape'
  };
}

/**
 * Componente ResponsiveContainer
 * 
 * Uso:
 * <ResponsiveContainer>
 *   <ResponsiveContainer.Mobile>
 *     Mobile view
 *   </ResponsiveContainer.Mobile>
 *   <ResponsiveContainer.Desktop>
 *     Desktop view
 *   </ResponsiveContainer.Desktop>
 * </ResponsiveContainer>
 */
export function ResponsiveContainer({ children }) {
  const { isMobile } = useResponsive();

  return children({ isMobile });
}

// Componentes de atalho
ResponsiveContainer.Mobile = ({ children }) => {
  const isMobile = useMediaQuery('(max-width: 640px)');
  return isMobile ? children : null;
};

ResponsiveContainer.Tablet = ({ children }) => {
  const isTablet = useMediaQuery('(min-width: 641px) and (max-width: 1024px)');
  return isTablet ? children : null;
};

ResponsiveContainer.Desktop = ({ children }) => {
  const isDesktop = useMediaQuery('(min-width: 1025px)');
  return isDesktop ? children : null;
};

ResponsiveContainer.SmallUp = ({ children }) => {
  const isSmall = useMediaQuery('(min-width: 640px)');
  return isSmall ? children : null;
};

ResponsiveContainer.MediumUp = ({ children }) => {
  const isMedium = useMediaQuery('(min-width: 768px)');
  return isMedium ? children : null;
};

ResponsiveContainer.LargeUp = ({ children }) => {
  const isLarge = useMediaQuery('(min-width: 1024px)');
  return isLarge ? children : null;
};

/**
 * Grid responsivo helper
 * 
 * Uso:
 * <div className={getResponsiveGridCols()}>
 *   {items.map(item => <ItemCard key={item.id} {...item} />)}
 * </div>
 */
export function getResponsiveGridCols(options = {}) {
  const {
    mobile = 1,
    tablet = 2,
    desktop = 3,
    large = 4
  } = options;

  return `grid grid-cols-${mobile} sm:grid-cols-${tablet} lg:grid-cols-${desktop} xl:grid-cols-${large} gap-4`;
}

/**
 * Padding responsivo helper
 */
export function getResponsivePadding(options = {}) {
  const {
    mobile = 4,
    tablet = 6,
    desktop = 8
  } = options;

  return `px-${mobile} sm:px-${tablet} lg:px-${desktop}`;
}

/**
 * Font size responsivo helper
 */
export function getResponsiveFontSize(options = {}) {
  const {
    mobile = 'text-base',
    tablet = 'sm:text-lg',
    desktop = 'lg:text-xl'
  } = options;

  return `${mobile} ${tablet} ${desktop}`;
}

/**
 * Clases comuns de responsividade
 */
export const ResponsiveClasses = {
  container: 'w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
  containerSm: 'w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8',
  containerLg: 'w-full max-w-full px-4 sm:px-6 lg:px-8',
  
  gridAuto: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4',
  gridAuto2Col: 'grid grid-cols-1 md:grid-cols-2 gap-4',
  gridAuto4Col: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4',
  
  padding: 'px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8',
  paddingY: 'py-4 sm:py-6 lg:py-8',
  paddingX: 'px-4 sm:px-6 lg:px-8',
  
  heading: 'text-2xl sm:text-3xl lg:text-4xl font-bold',
  subheading: 'text-lg sm:text-xl lg:text-2xl font-semibold',
  body: 'text-sm sm:text-base lg:text-lg'
};