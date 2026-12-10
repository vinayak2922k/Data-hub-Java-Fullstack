import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Navbar from './components/Navbar';
import PostForm from './components/PostForm';
import SectionHeader from './components/SectionHeader';
import PostGrid from './components/PostGrid';
import Footer from './components/Footer';
import { getPosts, deletePost, getUsers } from './api/postApi';
import './App.css';

export const App = () => {
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [deletingIds, setDeletingIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const activeFetchRef = useRef(null);

  const loadPosts = useCallback(async () => {
    if (activeFetchRef.current) {
      activeFetchRef.current.abort();
    }
    const controller = new AbortController();
    activeFetchRef.current = controller;

    setLoading(true);
    setError(null);
    setActionError(null);

    try {
      const data = await getPosts(controller.signal);
      setPosts(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(
        err.message === 'Failed to fetch'
          ? 'Could not reach the Spring Boot backend at port 5000. Ensure the server is running and CORS is enabled.'
          : err.message || 'Unable to fetch posts from the backend.'
      );
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    activeFetchRef.current = controller;

    const init = async () => {
      setLoading(true);
      setError(null);

      try {
        const [postsData, usersData] = await Promise.all([
          getPosts(controller.signal),
          getUsers(controller.signal).catch(() => []),
        ]);
        setPosts(Array.isArray(postsData) ? postsData : []);
        setUsers(Array.isArray(usersData) ? usersData : []);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(
          err.message === 'Failed to fetch'
            ? 'Could not reach the Spring Boot backend at port 5000. Ensure the server is running and CORS is enabled.'
            : err.message || 'Unable to fetch posts from the backend.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    init();

    return () => {
      controller.abort();
    };
  }, []);

  const handlePostCreated = (createdPost) => {
    if (!createdPost) return;
    setPosts((prev) => [createdPost, ...prev]);
    setError(null);
  };

  const handleDeletePost = async (id) => {
    setActionError(null);
    setDeletingIds((prev) => [...prev, id]);

    try {
      await deletePost(id);
      setPosts((prev) => prev.filter((post) => post.id !== id));
    } catch (err) {
      setActionError(
        err.message === 'Failed to fetch'
          ? 'Delete failed: backend is unreachable.'
          : err.message || 'Unable to delete post.'
      );
    } finally {
      setDeletingIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((post) => {
      const title = (post.title || '').toLowerCase();
      const content = (post.content || '').toLowerCase();
      const author = (post.author || post.authorDetails?.name || '').toLowerCase();
      return title.includes(q) || content.includes(q) || author.includes(q);
    });
  }, [posts, searchQuery]);

  const isFiltered = searchQuery.trim().length > 0;
  const isOnline = !loading && !error;

  return (
    <div id="top" className="app-shell">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClearSearch={() => setSearchQuery('')}
        postCount={posts.length}
        isOnline={isOnline}
        isLoading={loading}
      />

      <main className="hub-main container">
        <PostForm onPostCreated={handlePostCreated} users={users} />

        {actionError && (
          <div className="action-error-banner" role="alert">
            <span>{actionError}</span>
            <button
              type="button"
              className="dismiss-error-btn"
              onClick={() => setActionError(null)}
            >
              Dismiss
            </button>
          </div>
        )}

        <SectionHeader
          title={isFiltered ? `FILTERED: "${searchQuery.trim()}"` : 'LIVE ATLAS FEED'}
          subtitle="Real-time posts persisted in MongoDB Atlas with Cloudinary media storage"
          count={loading ? undefined : filteredPosts.length}
        />

        <PostGrid
          posts={filteredPosts}
          loading={loading}
          error={error}
          onRetry={loadPosts}
          onDelete={handleDeletePost}
          deletingIds={deletingIds}
          isFiltered={isFiltered}
          onClearFilter={() => setSearchQuery('')}
        />
      </main>

      <Footer />
    </div>
  );
};

export default App;
