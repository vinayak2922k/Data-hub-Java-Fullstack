import React from 'react';
import PostCard from './PostCard';
import { SkeletonGrid } from './Skeleton';
import EmptyState from './EmptyState';
import './PostGrid.css';

export const PostGrid = ({
  posts = [],
  loading = false,
  error = null,
  onRetry,
  onDelete,
  deletingIds = [],
  isFiltered = false,
  onClearFilter,
}) => {
  if (loading) {
    return <SkeletonGrid count={6} />;
  }

  if (error) {
    return (
      <EmptyState
        type="error"
        title="BACKEND UNREACHABLE"
        message={error}
        onAction={onRetry}
        actionLabel="Retry"
      />
    );
  }

  if (posts.length === 0) {
    return (
      <EmptyState
        type={isFiltered ? 'no-results' : 'empty'}
        onAction={isFiltered ? onClearFilter : undefined}
      />
    );
  }

  return (
    <div className="post-stub-grid" role="feed" aria-busy={loading}>
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onDelete={onDelete}
          isDeleting={deletingIds.includes(post.id)}
        />
      ))}
    </div>
  );
};

export default PostGrid;
