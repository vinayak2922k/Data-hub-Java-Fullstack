import React from 'react';
import './EmptyState.css';

export const EmptyState = ({
  type = 'empty',
  title,
  message,
  onAction,
  actionLabel,
}) => {
  let defaultTitle = 'NO DISPATCHES YET';
  let defaultMessage = 'The MongoDB Atlas archive is currently empty. Publish your first post above to see it appear here.';
  let defaultAction = null;

  if (type === 'no-results') {
    defaultTitle = 'NO MATCHING POSTS';
    defaultMessage = 'No posts matched your search filter. Try another keyword or clear your search.';
    defaultAction = 'Clear Filter';
  } else if (type === 'error') {
    defaultTitle = 'BACKEND UNREACHABLE';
    defaultMessage = 'Unable to connect to the Spring Boot API server. Start the server on port 5000 and retry.';
    defaultAction = 'Retry Connection';
  }

  const finalTitle = title || defaultTitle;
  const finalMessage = message || defaultMessage;
  const finalActionLabel = actionLabel || defaultAction;

  return (
    <div className={`hub-empty-state state-${type}`} role="status">
      <div className="empty-state-illustration" aria-hidden="true">
        {type === 'error' ? (
          <svg
            viewBox="0 0 24 24"
            width="64"
            height="64"
            fill="none"
            stroke="var(--accent-red)"
            strokeWidth="1.5"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            width="64"
            height="64"
            fill="none"
            stroke="var(--accent-amber)"
            strokeWidth="1.5"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
        )}
      </div>

      <h3 className="empty-state-title">{finalTitle}</h3>
      <p className="empty-state-desc">{finalMessage}</p>

      {onAction && finalActionLabel && (
        <button
          type="button"
          className="empty-state-btn"
          onClick={onAction}
        >
          {finalActionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
