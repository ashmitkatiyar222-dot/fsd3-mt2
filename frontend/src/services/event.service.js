const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

const parseResponse = async (response) => {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || `Request failed with status ${response.status}.`);
  }
  return data;
};

export const getApiBaseUrl = () => API_BASE_URL;

export const checkHealth = async () => {
  const response = await fetch(`${API_BASE_URL}/health`);
  return parseResponse(response);
};

export const fetchEvents = async (search = '', category = '') => {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (category.trim()) params.set('category', category.trim());
  const queryString = params.toString();
  const url = `${API_BASE_URL}/events${queryString ? `?${queryString}` : ''}`;

  const response = await fetch(url);
  return parseResponse(response);
};

export const createEvent = async (eventData) => {
  const response = await fetch(`${API_BASE_URL}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(eventData),
  });
  return parseResponse(response);
};

export const deleteEvent = async (eventId) => {
  const response = await fetch(`${API_BASE_URL}/events/${encodeURIComponent(eventId)}`, {
    method: 'DELETE',
  });
  return parseResponse(response);
};
