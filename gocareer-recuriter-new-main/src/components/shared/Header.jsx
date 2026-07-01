import { Search, Menu } from 'lucide-react';
import { useLayoutShell } from '../../app/layouts/LayoutShellContext.jsx';
import { PAGE_HEADER, PAGE_HEADER_DENSE } from '@/lib/page-layout';
import { cn } from '@/lib/utils';

const styles = {
  actionsInner: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' },
};

export default function Header({ title, subtitle, showSearch = true, actions, dense = false }) {
  const { isMobile, openMobileNav } = useLayoutShell();

  const hideSubtitleMobile = (isMobile && !showSearch) || dense;
  const compactSubtitle = isMobile && showSearch && !dense;

  return (
    <header className={cn(dense ? PAGE_HEADER_DENSE : PAGE_HEADER)}>
      <div className="app-page-header__lead">
        {isMobile && (
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={openMobileNav}
            className="app-page-header__menu-btn"
          >
            <Menu size={18} />
          </button>
        )}
        <div className="app-page-header__title-block">
          <div className="app-page-header__title">{title}</div>
          {subtitle && !hideSubtitleMobile && (
            <div
              className={cn(
                compactSubtitle ? 'app-page-header__subtitle--dense' : 'app-page-header__subtitle',
              )}
            >
              {subtitle}
            </div>
          )}
        </div>
      </div>

      {actions && (
        <div className="app-page-header__actions">
          <div style={styles.actionsInner}>{actions}</div>
        </div>
      )}

      {showSearch && (
        <div className="app-page-header__search-row">
          <div className="app-page-header__search-box">
            <Search size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
            <input
              className="app-page-header__search-input"
              placeholder="Search candidates, roles, skills..."
            />
          </div>
        </div>
      )}
    </header>
  );
}
