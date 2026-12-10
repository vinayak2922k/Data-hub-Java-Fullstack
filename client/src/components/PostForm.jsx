import React, { useState, useEffect, useRef } from 'react';
import { createPost } from '../api/postApi';
import './PostForm.css';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

export const PostForm = ({ onPostCreated, users = [] }) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const [formError, setFormError] = useState('');
  const [fileError, setFileError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!thumbnailFile) {
      setPreviewUrl(null);
      return undefined;
    }
    const objectUrl = URL.createObjectURL(thumbnailFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [thumbnailFile]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setFileError('');
    setFormError('');

    if (!file) {
      setThumbnailFile(null);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setFileError('Invalid file type. Please choose a JPG, PNG, or WEBP image.');
      setThumbnailFile(null);
      event.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      setFileError(`File is too large (${sizeMb} MB). Maximum allowed size is 2.00 MB.`);
      setThumbnailFile(null);
      event.target.value = '';
      return;
    }

    setThumbnailFile(file);
  };

  const clearSelectedFile = () => {
    setThumbnailFile(null);
    setFileError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setSuccessMsg('');

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();
    const trimmedAuthor = author.trim();

    if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
      setFormError('Title must be between 3 and 120 characters.');
      return;
    }
    if (trimmedContent.length < 5) {
      setFormError('Content must be at least 5 characters.');
      return;
    }
    if (!trimmedAuthor) {
      setFormError('Author name is required.');
      return;
    }
    if (fileError) {
      return;
    }

    const formData = new FormData();
    formData.append('title', trimmedTitle);
    formData.append('content', trimmedContent);
    formData.append('author', trimmedAuthor);
    if (thumbnailFile) {
      formData.append('thumbnail', thumbnailFile);
    }

    setIsSubmitting(true);
    try {
      const created = await createPost(formData);
      onPostCreated(created);
      setTitle('');
      setContent('');
      setAuthor('');
      clearSelectedFile();
      setSuccessMsg('Post published to MongoDB Atlas.');
    } catch (err) {
      setFormError(err.message || 'Failed to publish post.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="composer-card" aria-labelledby="composer-heading">
      <div className="composer-header">
        <div>
          <span className="composer-eyebrow">NEW DISPATCH</span>
          <h1 id="composer-heading" className="composer-title">
            Publish to The Data Hub
          </h1>
        </div>
        <span className="composer-meta-badge">POST /api/posts · MULTIPART</span>
      </div>

      <form className="composer-form" onSubmit={handleSubmit} noValidate>
        <div className="composer-grid">
          <div className="composer-fields">
            <div className="field-row">
              <div className="field-group">
                <label htmlFor="post-title" className="field-label">
                  Title <span className="field-req">*</span>
                </label>
                <input
                  id="post-title"
                  type="text"
                  className="field-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Zero-Downtime Spring Boot & MongoDB Integration"
                  maxLength={120}
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="field-group">
                <label htmlFor="post-author" className="field-label">
                  Author <span className="field-req">*</span>
                </label>
                <input
                  id="post-author"
                  type="text"
                  className="field-input"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. Vinayak Sharma"
                  maxLength={80}
                  disabled={isSubmitting}
                  required
                />
                {users.length > 0 && (
                  <div className="author-quick-picks" aria-label="Registered authors">
                    <span className="quick-pick-label">Atlas authors:</span>
                    {users.slice(0, 4).map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        className={`quick-pick-pill ${author === u.name ? 'active' : ''}`}
                        onClick={() => setAuthor(u.name)}
                        disabled={isSubmitting}
                      >
                        {u.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="post-content" className="field-label">
                Content <span className="field-req">*</span>
              </label>
              <textarea
                id="post-content"
                className="field-input field-textarea"
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your technical insight, engineering note, or dispatch..."
                disabled={isSubmitting}
                required
              />
            </div>
          </div>

          <div className="composer-upload-col">
            <span className="field-label">Thumbnail Image (Optional)</span>
            <label
              htmlFor="post-thumbnail"
              className={`upload-dropzone ${previewUrl ? 'has-preview' : ''} ${fileError ? 'has-error' : ''}`}
            >
              {previewUrl ? (
                <div className="upload-preview-wrapper">
                  <img
                    src={previewUrl}
                    alt="Thumbnail preview"
                    className="upload-preview-img"
                  />
                  <div className="upload-preview-bar">
                    <span className="upload-file-name">
                      {thumbnailFile?.name} ({Math.round((thumbnailFile?.size || 0) / 1024)} KB)
                    </span>
                  </div>
                </div>
              ) : (
                <div className="upload-placeholder">
                  <svg
                    viewBox="0 0 24 24"
                    width="32"
                    height="32"
                    fill="none"
                    stroke="var(--accent-amber)"
                    strokeWidth="1.6"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  <span className="upload-cta">Select JPG, PNG, or WEBP</span>
                  <span className="upload-hint">Max 2 MB · Hosted on Cloudinary</span>
                </div>
              )}

              <input
                ref={fileInputRef}
                id="post-thumbnail"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
                disabled={isSubmitting}
              />
            </label>

            {previewUrl && (
              <button
                type="button"
                className="clear-upload-btn"
                onClick={clearSelectedFile}
                disabled={isSubmitting}
              >
                Remove selected image
              </button>
            )}

            {fileError && (
              <p className="field-feedback feedback-error" role="alert">
                {fileError}
              </p>
            )}
          </div>
        </div>

        {(formError || successMsg) && (
          <div
            className={`composer-banner ${formError ? 'banner-error' : 'banner-success'}`}
            role={formError ? 'alert' : 'status'}
          >
            {formError || successMsg}
          </div>
        )}

        <div className="composer-actions">
          <span className="composer-footnote">
            Stored directly in MongoDB Atlas; optional cover images stream to Cloudinary.
          </span>
          <button
            type="submit"
            className="publish-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="btn-spinner" aria-hidden="true" />
                <span>Publishing…</span>
              </>
            ) : (
              <span>Publish Dispatch</span>
            )}
          </button>
        </div>
      </form>
    </section>
  );
};

export default PostForm;
