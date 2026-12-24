import { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import RegistrationForm from './components/RegistrationForm.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Events from './pages/Events.jsx';
import Registrations from './pages/Registrations.jsx';
import {
  checkHealth,
  createEvent,
  deleteEvent,
  fetchEvents,
} from './services/event.service.js';
import {
  createRegistration,
  fetchRegistrations,
} from './services/registration.service.js';

const VALID_PATHS = new Set(['/', '/events', '/register', '/registrations']);

const normalizePath = (pathname) => (VALID_PATHS.has(pathname) ? pathname : '/');

export default function App() {
  const [currentPath, setCurrentPath] = useState(() =>
    normalizePath(window.location.pathname)
  );
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [preselectedEventId, setPreselectedEventId] = useState('');

  const navigate = useCallback((path) => {
    const nextPath = normalizePath(path);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setCurrentPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [eventsData, registrationsData, healthData] = await Promise.all([
        fetchEvents(),
        fetchRegistrations(),
        checkHealth().catch(() => null),
      ]);
      setEvents(eventsData);
      setRegistrations(registrationsData);
      setHealth(healthData);
    } catch (err) {
      setError(
        err.message ||
          'Unable to connect to the backend API. Make sure the Express server and MongoDB are running.'
      );
      setHealth(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleCreateEvent = useCallback(async (payload) => {
    const created = await createEvent(payload);
    setEvents((prev) => [...prev, created].sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate)));
    return created;
  }, []);

  const handleDeleteEvent = useCallback(async (eventId) => {
    const result = await deleteEvent(eventId);
    setEvents((prev) => prev.filter((ev) => ev._id !== eventId));
    setRegistrations((prev) => prev.filter((reg) => String(reg.eventId?._id) !== eventId));
    return result;
  }, []);

  const handleCreateRegistration = useCallback(async (payload) => {
    const created = await createRegistration(payload);
    setRegistrations((prev) => [created, ...prev]);
    setEvents((prev) =>
      prev.map((ev) =>
        ev._id === payload.eventId
          ? { ...ev, registeredCount: (ev.registeredCount ?? 0) + 1 }
          : ev
      )
    );
    return created;
  }, []);

  const handleRegisterForEvent = useCallback(
    (eventId) => {
      setPreselectedEventId(eventId);
      navigate('/register');
    },
    [navigate]
  );

  const handleClearPreselection = useCallback(() => {
    setPreselectedEventId('');
  }, []);

  return (
    <div className="app-shell">
      <Navbar currentPath={currentPath} onNavigate={navigate} />

      <main className="main-content" id="main-content">
        {currentPath === '/' && (
          <Dashboard
            events={events}
            registrations={registrations}
            health={health}
            loading={loading}
            error={error}
            onNavigate={navigate}
            onRegisterForEvent={handleRegisterForEvent}
          />
        )}

        {currentPath === '/events' && (
          <Events
            events={events}
            onCreateEvent={handleCreateEvent}
            onDeleteEvent={handleDeleteEvent}
            onRegisterForEvent={handleRegisterForEvent}
          />
        )}

        {currentPath === '/register' && (
          <RegistrationForm
            events={events}
            preselectedEventId={preselectedEventId}
            onClearPreselection={handleClearPreselection}
            onCreateRegistration={handleCreateRegistration}
            onNavigateToEvents={() => navigate('/events')}
            onNavigateToRegistrations={() => navigate('/registrations')}
          />
        )}

        {currentPath === '/registrations' && (
          <Registrations
            events={events}
            registrations={registrations}
            loading={loading}
            error={error}
            onNavigateToRegister={() => navigate('/register')}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
