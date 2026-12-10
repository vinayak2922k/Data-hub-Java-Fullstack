const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

async function parseResponse(response) {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    const message =
      payload?.message ||
      `Request failed with status ${response.status} ${response.statusText}`;
    const error = new Error(message);
    error.status = response.status;
    error.details = payload?.errors || null;
    throw error;
  }

  return payload;
}

export async function getPosts(signal) {
  const response = await fetch(`${API_BASE_URL}/posts`, {
    method: 'GET',
    signal,
  });
  return parseResponse(response);
}

/**
 * Creates a post using multipart FormData.
 * Note: Content-Type is intentionally omitted so the browser sets the multipart boundary.
 */
export async function createPost(formData, signal) {
  const response = await fetch(`${API_BASE_URL}/posts`, {
    method: 'POST',
    body: formData,
    signal,
  });
  return parseResponse(response);
}

export async function deletePost(id, signal) {
  const response = await fetch(`${API_BASE_URL}/posts/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    signal,
  });
  return parseResponse(response);
}

export async function getUsers(signal) {
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: 'GET',
    signal,
  });
  return parseResponse(response);
}

export { API_BASE_URL };
