import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Activity } from '../types';
import { useLocale } from '../hooks/useLocale';
import { useActivityMode } from '@/modules/activity/ActivityModeProvider';
import { ACTIVITY_MODES } from '@/modules/activity/profiles';
import { preloadActivityMode } from '@/hooks/useActivities';

type Page = 'home' | 'tracks' | 'summary';

interface HeaderProps {
  dark: boolean;
  toggleTheme: () => void;
  activities: Activity[];
  page: Page;
  onNavigate: (p: Page) => void;
}

export function Header({ dark, toggleTheme, page, onNavigate }: HeaderProps) {
  const { locale, setLocale, t } = useLocale();
  const { mode, hrefForMode } = useActivityMode();
  const navigate = useNavigate();
  // Mirrors src/pages/index.tsx: only the newest request may commit a route.
  const navigationRequestRef = useRef(0);

  const englishModeLabel = {
    running: 'Running',
    cycling: 'Cycling',
    hiking: 'Hiking',
  } as const;

  const navItems: { label: string; page: Page }[] = [
    { label: t('home'), page: 'home' },
    { label: t('tracks'), page: 'tracks' },
    { label: 'Summary', page: 'summary' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-bg)]/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Logo + activity switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xl font-bold text-[var(--color-text)]">
            {mode.toUpperCase()}
            <span className="text-[var(--color-run)]">.</span>PAGE
          </span>
          <nav
            aria-label={locale === 'zh' ? '运动类型切换' : 'Activity switcher'}
            className="flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-1"
          >
            {ACTIVITY_MODES.map((activity) => {
              const targetHref = hrefForMode(activity.mode);
              const preloadTarget = () => {
                if (activity.mode !== mode) {
                  // Symmetric with the click path below: a speculative warm-up
                  // must never surface as an unhandled rejection.
                  void preloadActivityMode(activity.mode).catch(
                    () => undefined
                  );
                }
              };
              return (
                <Link
                  key={activity.mode}
                  to={targetHref}
                  onPointerEnter={preloadTarget}
                  onFocus={preloadTarget}
                  onClick={(event) => {
                    if (
                      activity.mode === mode ||
                      event.button !== 0 ||
                      event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey
                    ) {
                      return;
                    }
                    event.preventDefault();
                    const requestId = (navigationRequestRef.current += 1);
                    void preloadActivityMode(activity.mode)
                      .catch(() => undefined)
                      .then(() => {
                        // Modes warm up at different speeds, so without this a
                        // user who changes their mind lands on the tab they
                        // abandoned as soon as its larger payload arrives.
                        if (navigationRequestRef.current !== requestId) return;
                        navigate(targetHref);
                      });
                  }}
                  aria-current={activity.mode === mode ? 'page' : undefined}
                  className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                    activity.mode === mode
                      ? 'bg-[var(--color-accent)] font-medium text-white'
                      : 'text-[var(--color-muted)] hover:bg-[var(--color-bg)] hover:text-[var(--color-text)]'
                  }`}
                >
                  {locale === 'zh'
                    ? activity.label
                    : englishModeLabel[activity.mode]}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right nav */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-6">
          {navItems.map((item) => (
            <button
              aria-current={item.page === page ? 'page' : undefined}
              type="button"
              key={item.page}
              onClick={() => onNavigate(item.page)}
              className={`cursor-pointer border-0 bg-transparent p-0 text-sm transition-colors ${
                item.page === page
                  ? 'font-medium text-[var(--color-accent)]'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            aria-label={
              locale === 'zh'
                ? dark
                  ? '切换浅色模式'
                  : '切换深色模式'
                : dark
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
            }
            title={
              locale === 'zh'
                ? dark
                  ? '切换浅色模式'
                  : '切换深色模式'
                : dark
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
            }
            onClick={toggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-[var(--color-card)]"
          >
            {dark ? (
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            ) : (
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                />
              </svg>
            )}
          </button>
          <button
            onClick={() => setLocale(locale === 'zh' ? 'en' : 'zh')}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-[var(--color-muted)] transition-colors hover:bg-[var(--color-card)] hover:text-[var(--color-text)]"
            title={locale === 'zh' ? 'Switch to English' : '切换中文'}
          >
            {locale === 'zh' ? 'EN' : '中'}
          </button>
          <a
            href="https://dylan632.github.io/running_page/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={locale === 'zh' ? '跑步页面' : 'Running Page'}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-base leading-none text-[var(--color-muted)] transition-colors hover:bg-[var(--color-card)] hover:text-[var(--color-text)]"
            title={locale === 'zh' ? '跑步页面' : 'Running Page'}
          >
            <span aria-hidden="true">🏃‍♂️</span>
          </a>
        </div>
      </div>
    </header>
  );
}
