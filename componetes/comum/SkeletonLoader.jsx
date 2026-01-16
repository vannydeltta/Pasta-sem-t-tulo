import React from 'react';

/**
 * SkeletonLoader - Componente de loading skeleton
 * 
 * Uso:
 * <SkeletonLoader type="text" className="h-4 w-3/4" />
 * <SkeletonLoader type="card" count={3} />
 * <SkeletonLoader type="list" count={5} />
 * <SkeletonLoader type="avatar" size="lg" />
 */
export default function SkeletonLoader({
  type = 'text',
  count = 1,
  size = 'md',
  className = '',
  gap = 'gap-2'
}) {
  const shimmer = 'animate-pulse bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700';

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  const renderSkeleton = () => {
    switch (type) {
      case 'text':
        return (
          <div className={`${shimmer} rounded h-4 w-full ${className}`} />
        );

      case 'paragraph':
        return (
          <div className={`space-y-2 ${className}`}>
            <div className={`${shimmer} rounded h-4 w-full`} />
            <div className={`${shimmer} rounded h-4 w-5/6`} />
            <div className={`${shimmer} rounded h-4 w-4/6`} />
          </div>
        );

      case 'avatar':
        return (
          <div className={`${shimmer} rounded-full ${sizeClasses[size]} ${className}`} />
        );

      case 'card':
        return (
          <div className={`${shimmer} rounded-lg p-4 ${className}`}>
            <div className={`${shimmer} rounded h-6 w-1/2 mb-4`} />
            <div className="space-y-2">
              <div className={`${shimmer} rounded h-4 w-full`} />
              <div className={`${shimmer} rounded h-4 w-5/6`} />
            </div>
          </div>
        );

      case 'image':
        return (
          <div className={`${shimmer} rounded-lg aspect-video ${className}`} />
        );

      case 'list':
        return (
          <div className={`space-y-3 ${className}`}>
            {Array.from({ length: count }).map((_, i) => (
              <div key={i} className="flex gap-3">
                <div className={`${shimmer} rounded-full w-10 h-10 flex-shrink-0`} />
                <div className="flex-1 space-y-2">
                  <div className={`${shimmer} rounded h-4 w-3/4`} />
                  <div className={`${shimmer} rounded h-3 w-1/2`} />
                </div>
              </div>
            ))}
          </div>
        );

      case 'table':
        return (
          <div className={`space-y-2 ${className}`}>
            {Array.from({ length: count }).map((_, i) => (
              <div key={i} className="grid grid-cols-4 gap-2">
                <div className={`${shimmer} rounded h-10`} />
                <div className={`${shimmer} rounded h-10`} />
                <div className={`${shimmer} rounded h-10`} />
                <div className={`${shimmer} rounded h-10`} />
              </div>
            ))}
          </div>
        );

      case 'button':
        return (
          <div className={`${shimmer} rounded-lg h-10 w-24 ${className}`} />
        );

      default:
        return (
          <div className={`${shimmer} rounded h-4 w-full ${className}`} />
        );
    }
  };

  if (type === 'list' || type === 'table') {
    return renderSkeleton();
  }

  if (count === 1) {
    return renderSkeleton();
  }

  return (
    <div className={`space-y-${gap.split('-')[1] || '2'} ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          {renderSkeleton()}
        </div>
      ))}
    </div>
  );
}

/**
 * Variantes pré-configuradas
 */
export const Skeletons = {
  text: (count = 1) => (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonLoader key={i} type="text" />
      ))}
    </div>
  ),
  paragraph: () => <SkeletonLoader type="paragraph" />,
  card: (count = 1) => (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonLoader key={i} type="card" />
      ))}
    </div>
  ),
  list: (count = 5) => <SkeletonLoader type="list" count={count} />,
  table: (rows = 5) => <SkeletonLoader type="table" count={rows} />,
  grid: (count = 6) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonLoader key={i} type="card" />
      ))}
    </div>
  )
};

/**
 * Wrapper com Suspense
 * 
 * Uso:
 * <SkeletonWrapper type="card">
 *   <SomeAsyncComponent />
 * </SkeletonWrapper>
 */
export function SkeletonWrapper({
  children,
  type = 'card',
  fallback
}) {
  return (
    <React.Suspense fallback={fallback || <SkeletonLoader type={type} />}>
      {children}
    </React.Suspense>
  );
}