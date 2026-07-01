import { useState, useCallback, memo } from 'react';

/**
 * Lightweight virtual list (no react-window) for long stage columns.
 */
function VirtualColumnList({ items, height, itemHeight, overscan = 3, renderItem }) {
  const [scrollTop, setScrollTop] = useState(0);

  const onScroll = useCallback((e) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const totalHeight = items.length * itemHeight;
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const visibleCount = Math.ceil(height / itemHeight) + overscan * 2;
  const endIndex = Math.min(items.length, startIndex + visibleCount);
  const offsetY = startIndex * itemHeight;

  return (
    <div
      className="pipeline-virtual-list admin-scroll"
      style={{ height, overflowY: 'auto', overflowX: 'hidden' }}
      onScroll={onScroll}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ position: 'absolute', top: offsetY, left: 0, right: 0 }}>
          {items.slice(startIndex, endIndex).map((item, i) => (
            <div
              key={item._id ?? startIndex + i}
              style={{ height: itemHeight, boxSizing: 'border-box', paddingRight: 4 }}
            >
              {renderItem(item, startIndex + i)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default memo(VirtualColumnList);
