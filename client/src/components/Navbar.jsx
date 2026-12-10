import React from 'react';
import SearchBar from './SearchBar';
import './Navbar.css';

export const Navbar = ({
  searchQuery = '',
  onSearchChange,
  onClearSearch,
  postCount = 0,
  isOnline = false,
  isLoading = false,
}) => {
  const statusLabel = isLoading
    ? 'SYNCING API'
    : isOnline
    ? 'SPRING API LIVE'
    : 'API OFFLINE';

  const statusClass = isLoading
    ? 'status-syncing'
    : isOnline
    ? 'status-online'
    : 'status-offline';

  return (
    <header className="hub-header">
      <div className="container hub-header-inner">
        <a href="#top" className="hub-brand" aria-label="The Data Hub Home">
          <span className="brand-emblem" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              stroke="var(--accent-amber)"
              strokeWidth="2"
            >
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
          </span>
          <span className="brand-wordmark">
            DATA<span className="brand-dash">—</span>HUB
          </span>
        </a>

        <div className="hub-header-search">
          <SearchBar
            value={searchQuery}
            onChange={onSearchChange}
            onClear={onClearSearch}
          />
        </div>

        <div className="hub-header-meta">
          <span className={`api-status-pill ${statusClass}`} role="status">
            <span className="status-dot" aria-hidden="true" />
            <span>{statusLabel}</span>
          </span>

          <span className="posts-count-pill" title="Posts loaded from MongoDB Atlas">
            <span className="count-label">ATLAS</span>
            <span className="count-num">{String(postCount).padStart(2, '0')}</span>
          </span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
