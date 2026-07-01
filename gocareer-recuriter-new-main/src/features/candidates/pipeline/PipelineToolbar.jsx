import { useEffect, useRef, useState } from 'react';
import { Search, SlidersHorizontal, X, LayoutGrid, List, Columns3, Maximize2 } from 'lucide-react';
import {
  SORT_OPTIONS,
  MIN_SCORE_FILTER_OPTIONS,
  OFFER_FILTER_OPTIONS,
  hasActivePipelineFilters,
} from './pipeline.constants.js';

export default function PipelineToolbar({
  search,
  onSearchChange,
  sort,
  onSortChange,
  filters,
  onFiltersChange,
  stages = [],
  onClearFilters,
  hasFilters,
  viewMode = 'kanban',
  onViewModeChange,
  isFullscreen = false,
  onToggleFullscreen,
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersRef = useRef(null);
  const filtersActive = hasActivePipelineFilters(filters);

  useEffect(() => {
    if (!filtersOpen) return;
    const onPointerDown = (e) => {
      if (filtersRef.current && !filtersRef.current.contains(e.target)) {
        setFiltersOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setFiltersOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [filtersOpen]);

  const setFilter = (key, value) => {
    onFiltersChange?.({ ...filters, [key]: value });
  };

  return (
    <div className="pipeline-toolbar">
      <label className="pipeline-toolbar__search">
        <Search className="size-4 shrink-0" aria-hidden />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search candidates…"
          aria-label="Search candidates"
        />
      </label>

      <div className="pipeline-toolbar__filters" ref={filtersRef}>
        <button
          type="button"
          className={`pipeline-toolbar__chip${filtersActive ? ' is-active' : ''}`}
          aria-label="Filters"
          aria-expanded={filtersOpen}
          aria-haspopup="dialog"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <SlidersHorizontal className="size-3.5" />
          Filters
          {filtersActive ? <span className="pipeline-toolbar__filter-dot" aria-hidden /> : null}
        </button>

        {filtersOpen && (
          <div className="pipeline-filters-panel" role="dialog" aria-label="Filter candidates">
            <div className="pipeline-filters-panel__head">
              <span className="pipeline-filters-panel__title">Filters</span>
              {filtersActive && (
                <button
                  type="button"
                  className="pipeline-filters-panel__reset"
                  onClick={() => {
                    onFiltersChange?.({ stage: '', minScore: 0, offerStatus: 'all' });
                  }}
                >
                  Reset
                </button>
              )}
            </div>

            <label className="pipeline-filters-panel__field">
              <span>Pipeline stage</span>
              <select
                value={filters?.stage || ''}
                onChange={(e) => setFilter('stage', e.target.value)}
              >
                <option value="">All stages</option>
                {stages.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>

            <label className="pipeline-filters-panel__field">
              <span>Minimum match score</span>
              <select
                value={String(filters?.minScore ?? 0)}
                onChange={(e) => setFilter('minScore', Number(e.target.value))}
              >
                {MIN_SCORE_FILTER_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="pipeline-filters-panel__field">
              <span>Offer letter</span>
              <select
                value={filters?.offerStatus || 'all'}
                onChange={(e) => setFilter('offerStatus', e.target.value)}
              >
                {OFFER_FILTER_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className="pipeline-filters-panel__apply"
              onClick={() => setFiltersOpen(false)}
            >
              Apply filters
            </button>
          </div>
        )}
      </div>

      <select value={sort} onChange={(e) => onSortChange(e.target.value)} aria-label="Sort by">
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            Sort: {o.label}
          </option>
        ))}
      </select>

      {hasFilters && (
        <button type="button" className="pipeline-toolbar__chip" onClick={onClearFilters}>
          <X className="size-3.5" />
          Clear
        </button>
      )}

      <div className="pipeline-toolbar__views" role="group" aria-label="View mode">
        <button
          type="button"
          className={`pipeline-toolbar__view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
          onClick={() => onViewModeChange?.('grid')}
          aria-label="Grid view"
          aria-pressed={viewMode === 'grid'}
        >
          <LayoutGrid className="size-4" />
        </button>
        <button
          type="button"
          className={`pipeline-toolbar__view-btn ${viewMode === 'list' ? 'is-active' : ''}`}
          onClick={() => onViewModeChange?.('list')}
          aria-label="List view"
          aria-pressed={viewMode === 'list'}
        >
          <List className="size-4" />
        </button>
        <button
          type="button"
          className={`pipeline-toolbar__view-btn ${viewMode === 'kanban' ? 'is-active' : ''}`}
          onClick={() => onViewModeChange?.('kanban')}
          aria-label="Kanban view"
          aria-pressed={viewMode === 'kanban'}
        >
          <Columns3 className="size-4" />
        </button>
        <button
          type="button"
          className={`pipeline-toolbar__view-btn ${isFullscreen ? 'is-active' : ''}`}
          onClick={() => onToggleFullscreen?.()}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          aria-pressed={isFullscreen}
        >
          <Maximize2 className="size-4" />
        </button>
      </div>
    </div>
  );
}
