import { useEffect, useMemo, useRef } from 'react';
import { ArrowUpRight, Ellipsis, LogOut, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDemo } from '../context/DemoContext';

const itemClass =
  'flex min-h-8 w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] font-medium transition-colors hover:bg-[#edf4ff] hover:text-[#0847BA] focus-visible:outline-2 focus-visible:outline-[#0847BA]';
const dockItem =
  'flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 text-[10px] leading-tight font-semibold text-[#445977] hover:bg-[#f3f7fd] focus-visible:outline-2 focus-visible:outline-[#0847BA]';
const dockIcon = 'grid h-6 w-7 shrink-0 place-items-center rounded-md';

function groupItems(items) {
  const sections = [];
  for (const item of items) {
    const label = item.section || '';
    const last = sections[sections.length - 1];
    if (!last || last.label !== label) sections.push({ label, items: [item] });
    else last.items.push(item);
  }
  return sections;
}

export default function PortalWorkspace({
  title,
  items,
  active,
  onSelect,
  onLogout,
  action,
  children,
  showSectionTitle = true,
  mobileItems,
}) {
  const { siteSettings } = useDemo();
  const drawer = useRef(null);
  const selectedItem = items.find(({ id }) => id === active);
  const activeLabel = selectedItem?.label;
  const brand = siteSettings?.brandName || 'VISAIGO';
  const logo = siteSettings?.logoUrl || '/logo.png';
  const sections = useMemo(() => groupItems(items), [items]);
  const quickItems = mobileItems
    ? mobileItems.map((id) => items.find((item) => item.id === id)).filter(Boolean)
    : items.slice(0, 4);
  const moreActive = Boolean(selectedItem && !quickItems.some(({ id }) => id === active));

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    function handleResize(event) {
      if (event.matches) drawer.current?.close();
    }
    desktop.addEventListener('change', handleResize);
    return () => desktop.removeEventListener('change', handleResize);
  }, []);

  function closeDrawer() {
    drawer.current?.close();
  }

  function selectItem(id) {
    onSelect?.(id);
    closeDrawer();
    window.scrollTo(0, 0);
  }

  function navItem({ id, label, shortLabel, icon: Icon, badge, href }) {
    const selected = id === active;
    const classes = `${itemClass} ${selected ? 'bg-[#e8f0ff] text-[#0847BA] shadow-[inset_2px_0_0_#0847BA]' : 'text-[#4a5f7a]'}`;
    const content = (
      <>
        <Icon aria-hidden="true" className="size-3.5 shrink-0" />
        <span className="min-w-0 flex-1 truncate">{shortLabel || label}</span>
        {badge > 0 ? (
          <span className="rounded-md bg-[#daeaff] px-1.5 text-[10px] font-semibold tabular-nums text-[#173c70]">
            {badge}
          </span>
        ) : null}
      </>
    );
    return href ? (
      <Link key={id} to={href} onClick={closeDrawer} aria-current={selected ? 'page' : undefined} className={classes}>
        {content}
      </Link>
    ) : (
      <button
        key={id}
        type="button"
        aria-pressed={selected}
        className={`${classes} cursor-pointer`}
        onClick={() => selectItem(id)}
      >
        {content}
      </button>
    );
  }

  function navigation() {
    return (
      <>
        <nav
          aria-label={title ? `${title} navigation` : 'Admin navigation'}
          className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-2 py-2"
        >
          {sections.map(({ label, items: sectionItems }) => (
            <div key={label || 'main'} className="space-y-0.5">
              {label ? (
                <p className="px-2 pb-1 text-[10px] font-semibold tracking-[0.12em] text-[#9bb0c9] uppercase">
                  {label}
                </p>
              ) : null}
              {sectionItems.map(navItem)}
            </div>
          ))}
        </nav>
        <div className="shrink-0 space-y-1 border-t border-[#e6eef8] p-2">
          <Link to="/" className={`${itemClass} text-[#4a5f7a]`} onClick={closeDrawer}>
            <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" /> Public site
          </Link>
          <button
            type="button"
            className="flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-lg bg-[#c52433] px-2.5 py-2 text-left text-[12.5px] font-semibold text-white transition-colors hover:bg-[#ad1f2c]"
            onClick={() => {
              closeDrawer();
              onLogout();
            }}
          >
            <LogOut aria-hidden="true" className="size-3.5 shrink-0" /> Sign out
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="min-h-dvh bg-[#f5f7fb]">
      <div className="flex min-h-dvh items-start">
        <aside className="sticky top-0 hidden h-dvh w-[172px] shrink-0 flex-col border-r border-[#e6eef8] bg-white lg:flex xl:w-[184px]">
          <div className="w-full border-b border-[#e6eef8]">
            <Link
              to="/"
              className="flex min-h-[52px] w-full items-center bg-white px-2.5 py-1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0847BA]"
            >
              <img src={logo} alt={brand} className="h-10 w-auto max-w-full object-contain object-left" />
            </Link>
          </div>
          {navigation()}
        </aside>

        <div className="min-h-dvh min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex min-h-11 items-center justify-between gap-2 border-b border-[#e6eef8] bg-white/95 px-2.5 backdrop-blur-sm sm:px-3 lg:min-h-12 lg:px-4">
            <Link
              to="/"
              className="inline-flex min-h-9 max-w-[42%] shrink-0 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-[#0847BA] lg:hidden"
            >
              <img src={logo} alt={brand} className="h-8 w-auto max-w-full object-contain object-left" />
            </Link>
            <div className="min-w-0 flex-1 text-right lg:text-left">
              {showSectionTitle && activeLabel ? (
                <h1 className="truncate text-[13px] font-semibold tracking-tight text-[#142a49] sm:text-sm">
                  {activeLabel}
                </h1>
              ) : (
                <span className="block truncate text-[13px] font-semibold text-[#142a49]">{title}</span>
              )}
            </div>
            {action}
          </header>
          <div className="w-full px-2.5 pt-2.5 pb-[calc(72px+env(safe-area-inset-bottom,0px))] sm:px-3 lg:px-4 lg:pb-5">
            {children}
          </div>
        </div>
      </div>

      <nav
        aria-label="Workspace shortcuts"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e6eef8] bg-white/95 px-1 pt-1 pb-[calc(3px+env(safe-area-inset-bottom,0px))] shadow-[0_-8px_24px_-16px_#17396755] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto flex max-w-lg gap-0.5">
          {quickItems.map(({ id, label, shortLabel, icon: Icon, href }) => {
            const selected = id === active;
            const classes = `${dockItem} ${selected ? 'text-[#0847BA]' : ''}`;
            const content = (
              <>
                <span className={`${dockIcon} ${selected ? 'bg-[#e8f0ff]' : ''}`}>
                  <Icon aria-hidden="true" className="size-3.5" />
                </span>
                <span className="max-w-full truncate">{shortLabel || label}</span>
              </>
            );
            return href ? (
              <Link key={id} to={href} aria-label={label} aria-current={selected ? 'page' : undefined} className={classes}>
                {content}
              </Link>
            ) : (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-pressed={selected}
                onClick={() => selectItem(id)}
                className={`${classes} cursor-pointer`}
              >
                {content}
              </button>
            );
          })}
          <button
            type="button"
            aria-haspopup="dialog"
            aria-label="More workspace options"
            onClick={() => drawer.current?.showModal()}
            className={`${dockItem} cursor-pointer ${moreActive ? 'text-[#0847BA]' : ''}`}
          >
            <span className={`${dockIcon} ${moreActive ? 'bg-[#e8f0ff]' : ''}`}>
              <Ellipsis aria-hidden="true" className="size-4" />
            </span>
            <span>More</span>
          </button>
        </div>
      </nav>

      <dialog
        ref={drawer}
        aria-label={title ? `${title} menu` : 'Admin menu'}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDrawer();
        }}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-[min(100dvw,16.5rem)] max-w-none overflow-hidden border-0 border-l border-[#e6eef8] bg-white p-0 text-[#142a49] shadow-[-12px_0_36px_-18px_rgba(8,35,90,.4)] open:flex open:flex-col backdrop:bg-[#102647]/42 lg:hidden"
      >
        <div className="flex h-full min-h-0 flex-col">
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#e6eef8] px-2.5 py-2">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-[#9bb0c9] uppercase">Menu</p>
            <button
              type="button"
              autoFocus
              aria-label="Close workspace navigation"
              onClick={closeDrawer}
              className="grid size-8 cursor-pointer place-items-center rounded-lg text-[#52647b] hover:bg-[#edf4ff] hover:text-[#0847BA]"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
          {navigation()}
        </div>
      </dialog>
    </div>
  );
}
