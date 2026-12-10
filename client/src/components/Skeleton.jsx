import React from 'react';
import './Skeleton.css';

export const SkeletonCard = () => {
  return (
    <div className="skeleton-stub" aria-hidden="true">
      <div className="skeleton-media skeleton-shimmer" />

      <div className="skeleton-perforation">
        <span className="skeleton-notch skeleton-notch-left" />
        <span className="skeleton-notch skeleton-notch-right" />
      </div>

      <div className="skeleton-body">
        <div className="skeleton-line skeleton-title skeleton-shimmer" />
        <div className="skeleton-line skeleton-excerpt skeleton-shimmer" />
        <div className="skeleton-line skeleton-excerpt-short skeleton-shimmer" />
        <div className="skeleton-meta">
          <div className="skeleton-line skeleton-author skeleton-shimmer" />
          <div className="skeleton-badge skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
};

export const SkeletonGrid = ({ count = 6 }) => {
  return (
    <div className="skeleton-grid" role="status" aria-label="Loading posts">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={`skeleton-${index}`} />
      ))}
    </div>
  );
};

export default SkeletonCard;
