import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Box } from '@mantine/core';
import { useViewportSize } from '@mantine/hooks';

interface VirtualizedGridProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  itemHeight: number;
  itemsPerRow: number;
  gap?: number;
  containerHeight?: number;
  overscan?: number; // Number of items to render outside visible area
  onScroll?: (scrollTop: number) => void;
}

export function VirtualizedGrid<T>({
  items,
  renderItem,
  itemHeight,
  itemsPerRow,
  gap = 16,
  containerHeight = 600,
  overscan = 5,
  onScroll,
}: VirtualizedGridProps<T>) {
  const { width } = useViewportSize();
  const [scrollTop, setScrollTop] = useState(0);
  const scrollElementRef = useRef<HTMLDivElement>(null);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const newScrollTop = e.currentTarget.scrollTop;
    setScrollTop(newScrollTop);
    onScroll?.(newScrollTop);
  }, [onScroll]);

  const gridMetrics = useMemo(() => {
    const totalRows = Math.ceil(items.length / itemsPerRow);
    const totalHeight = totalRows * (itemHeight + gap) - gap;
    
    // Calculate visible range
    const startRow = Math.floor(scrollTop / (itemHeight + gap));
    const endRow = Math.min(
      totalRows - 1,
      Math.ceil((scrollTop + containerHeight) / (itemHeight + gap))
    );
    
    // Add overscan
    const startRowWithOverscan = Math.max(0, startRow - overscan);
    const endRowWithOverscan = Math.min(totalRows - 1, endRow + overscan);
    
    const startIndex = startRowWithOverscan * itemsPerRow;
    const endIndex = Math.min(items.length - 1, (endRowWithOverscan + 1) * itemsPerRow - 1);
    
    return {
      totalHeight,
      startRow: startRowWithOverscan,
      endRow: endRowWithOverscan,
      startIndex,
      endIndex,
      offsetY: startRowWithOverscan * (itemHeight + gap),
    };
  }, [items.length, itemsPerRow, itemHeight, gap, scrollTop, containerHeight, overscan]);

  const visibleItems = useMemo(() => {
    return items.slice(gridMetrics.startIndex, gridMetrics.endIndex + 1);
  }, [items, gridMetrics.startIndex, gridMetrics.endIndex]);

  const renderVisibleItems = useMemo(() => {
    const rows: React.ReactNode[] = [];
    
    for (let i = 0; i < visibleItems.length; i += itemsPerRow) {
      const rowItems = visibleItems.slice(i, i + itemsPerRow);
      const rowIndex = Math.floor((gridMetrics.startIndex + i) / itemsPerRow);
      
      const row = (
        <Box
          key={`row-${rowIndex}`}
          style={{
            display: 'flex',
            gap: gap,
            marginBottom: gap,
            height: itemHeight,
          }}
        >
          {rowItems.map((item, itemIndex) => (
            <Box
              key={gridMetrics.startIndex + i + itemIndex}
              style={{
                flex: `0 0 calc((100% - ${gap * (itemsPerRow - 1)}px) / ${itemsPerRow})`,
                height: itemHeight,
              }}
            >
              {renderItem(item, gridMetrics.startIndex + i + itemIndex)}
            </Box>
          ))}
          
          {/* Fill empty slots in last row */}
          {rowItems.length < itemsPerRow && (
            Array.from({ length: itemsPerRow - rowItems.length }).map((_, emptyIndex) => (
              <Box
                key={`empty-${emptyIndex}`}
                style={{
                  flex: `0 0 calc((100% - ${gap * (itemsPerRow - 1)}px) / ${itemsPerRow})`,
                  height: itemHeight,
                }}
              />
            ))
          )}
        </Box>
      );
      
      rows.push(row);
    }
    
    return rows;
  }, [visibleItems, itemsPerRow, itemHeight, gap, gridMetrics.startIndex, renderItem]);

  return (
    <Box
      ref={scrollElementRef}
      style={{
        height: containerHeight,
        overflow: 'auto',
        position: 'relative',
      }}
      onScroll={handleScroll}
    >
      {/* Total height placeholder */}
      <Box style={{ height: gridMetrics.totalHeight, position: 'relative' }}>
        {/* Visible items container */}
        <Box
          style={{
            position: 'absolute',
            top: gridMetrics.offsetY,
            left: 0,
            right: 0,
          }}
        >
          {renderVisibleItems}
        </Box>
      </Box>
    </Box>
  );
}

// Hook for responsive columns
export function useResponsiveColumns(minItemWidth: number = 300): number {
  const { width } = useViewportSize();
  
  return useMemo(() => {
    if (width < 768) return 1; // Mobile
    if (width < 1024) return 2; // Tablet
    
    // Desktop: calculate based on container width
    const maxColumns = Math.floor(width / minItemWidth);
    return Math.max(1, Math.min(4, maxColumns)); // Cap at 4 columns
  }, [width, minItemWidth]);
}

// Hook for virtual scrolling performance metrics
export function useVirtualScrollMetrics() {
  const [metrics, setMetrics] = useState({
    totalItems: 0,
    visibleItems: 0,
    renderTime: 0,
    scrollPosition: 0,
  });

  const updateMetrics = useCallback((data: Partial<typeof metrics>) => {
    setMetrics(prev => ({ ...prev, ...data }));
  }, []);

  return { metrics, updateMetrics };
}
