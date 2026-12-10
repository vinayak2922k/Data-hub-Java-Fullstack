import React from 'react';
import './PostCard.css';

function formatTimestamp(isoString) {
  if (!isoString) return 'Just now';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export const PostCard = ({ post, onDelete, isDeleting = false }) => {
  const displayAuthor = post.author || post.authorDetails?.name || 'Anonymous';
  const shortId = post.id ? post.id.slice(-6).toUpperCase() : 'NEW';

  return (
    <article className="post-stub-card">
      {post.thumbnailUrl ? (
        <div className="post-media-wrap">
          <img
            src={post.thumbnailUrl}
            alt={post.title}
            className="post-media-img"
            loading="lazy"
          />
          <span className="post-id-chip">#{shortId}</span>
        </div>
      ) : (
        <div className="post-header-strip">
          <span className="strip-label">TEXT DISPATCH</span>
          <span className="post-id-chip strip-chip">#{shortId}</span>
        </div>
      )}

      <div className="post-perforation" aria-hidden="true">
        <span className="post-notch post-notch-left" />
        <span className="post-notch post-notch-right" />
      </div>

      <div className="post-card-body">
        <div className="post-meta-top">
          <span className="post-author-tag">{displayAuthor}</span>
          <time className="post-date" dateTime={post.createdAt || ''}>
            {formatTimestamp(post.createdAt)}
          </time>
        </div>

        <h3 className="post-title">{post.title}</h3>
        <p className="post-content">{post.content}</p>

        <div className="post-card-footer">
          <span className="post-storage-tag">
            {post.thumbnailUrl ? 'Cloudinary + Atlas' : 'MongoDB Atlas'}
          </span>

          <button
            type="button"
            className="post-delete-btn"
            onClick={() => onDelete(post.id)}
            disabled={isDeleting}
            aria-label={`Delete post ${post.title}`}
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
