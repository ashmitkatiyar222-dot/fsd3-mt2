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

export const fetchRegistrations = async (eventId = '') => {
  const params = new URLSearchParams();
  if (eventId.trim()) params.set('eventId', eventId.trim());
  const queryString = params.toString();
  const url = `${API_BASE_URL}/registrations${queryString ? `?${queryString}` : ''}`;

  const response = await fetch(url);
  return parseResponse(response);
};

export const createRegistration = async (registrationData) => {
  const response = await fetch(`${API_BASE_URL}/registrations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(registrationData),
  });
  return parseResponse(response);
};
