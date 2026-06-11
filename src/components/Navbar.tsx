'use client';

import React from 'react';

interface NavbarProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  favoritesCount: number;
  showFavoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
  onOpenAddCafe: () => void;
  hasApiKey: boolean;
  onResetApiKey: () => void;
  isSystemKey?: boolean;
  onOpenDevConsole: () => void;
}

export default function Navbar({
  darkMode,
  onToggleDarkMode,
  favoritesCount,
  showFavoritesOnly,
  onToggleFavoritesOnly,
  onOpenAddCafe,
  hasApiKey,
  onResetApiKey,
  isSystemKey = false,
  onOpenDevConsole,
}: NavbarProps) {
  return (
    <nav
      className="navbar"
      style={{
        height: '64px',
        backgroundColor: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'between',
        padding: '0 var(--spacing-lg)',
        zIndex: 100,
        position: 'relative',
        transition: 'background-color var(--transition-normal), border-color var(--transition-normal)',
      }}
    >
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', maxWidth: 'none', padding: 0 }}>
        {/* Brand Logo & Name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transition: 'stroke var(--transition-normal)' }}
          >
            <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
            <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
            <line x1="6" x2="6" y1="2" y2="4" />
            <line x1="10" x2="10" y1="2" y2="4" />
            <line x1="14" x2="14" y1="2" y2="4" />
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontFamily: 'var(--font-geist-mono), monospace',
                fontWeight: 800,
                fontSize: '1.2rem',
                letterSpacing: '-0.03em',
                color: 'var(--color-primary)',
                lineHeight: 1.1,
                transition: 'color var(--transition-normal)',
              }}
            >
              CAFE FINDER
            </span>
            <span style={{ fontSize: '0.65rem', color: 'var(--color-text-light)', fontWeight: 500, letterSpacing: '0.05em' }}>
              POWERED BY GOOGLE MAPS
            </span>
          </div>
        </div>

        {/* Toolbar Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
          {/* Add Cafe Button */}
          <button
            onClick={onOpenAddCafe}
            className="btn btn-primary"
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
          >
            <span>+ Add Cafe</span>
          </button>

          {/* Bookmark Filters */}
          <button
            onClick={onToggleFavoritesOnly}
            className={`btn ${showFavoritesOnly ? 'btn-accent' : 'btn-secondary'}`}
            style={{
              padding: '0.5rem 1rem',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
            title={showFavoritesOnly ? 'Show all cafes' : 'Show bookmarked cafes'}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill={showFavoritesOnly ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            <span className="hide-mobile">Favorites</span>
            <span
              style={{
                backgroundColor: showFavoritesOnly ? 'rgba(255,255,255,0.25)' : 'var(--color-surface-alt)',
                color: showFavoritesOnly ? '#ffffff' : 'var(--color-text-main)',
                padding: '0.1rem 0.4rem',
                borderRadius: '999px',
                fontSize: '0.75rem',
                fontWeight: 700,
              }}
            >
              {favoritesCount}
            </span>
          </button>

          {/* Dark Mode Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="btn btn-secondary btn-icon"
            aria-label="Toggle Theme"
            style={{ width: '36px', height: '36px' }}
          >
            {darkMode ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="M4.93 4.93l1.41 1.41" />
                <path d="M17.66 17.66l1.41 1.41" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="M6.34 17.66l-1.41 1.41" />
                <path d="M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>

          {/* Dev Console Toggle Button */}
          <button
            onClick={onOpenDevConsole}
            className="btn btn-secondary btn-icon"
            style={{ width: '36px', height: '36px' }}
            title="Open Developer Performance Console"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="4 17 10 11 4 5" />
              <line x1="12" y1="19" x2="20" y2="19" />
            </svg>
          </button>

          {/* Reset API Key Button */}
          {hasApiKey && !isSystemKey && (
            <button
              onClick={onResetApiKey}
              className="btn btn-secondary btn-icon"
              style={{ width: '36px', height: '36px' }}
              title="Reset Google Maps API Key"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
