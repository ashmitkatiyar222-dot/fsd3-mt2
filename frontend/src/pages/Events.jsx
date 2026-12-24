import { useCallback, useEffect, useState } from 'react';
import EventForm from '../components/EventForm.jsx';
import EventList from '../components/EventList.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { fetchEvents } from '../services/event.service.js';

export default function Events({
  events: allEvents,
  onCreateEvent,
  onDeleteEvent,
  onRegisterForEvent,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [displayedEvents, setDisplayedEvents] = useState(allEvents);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState(null);
  const [eventToDelete, setEventToDelete] = useState(null);

  const hasFilters = Boolean(searchQuery.trim() || selectedCategory);

  const loadFilteredEvents = useCallback(async (search, category) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchEvents(search, category);
      setDisplayedEvents(data);
    } catch (err) {
      setError(err.message || 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasFilters) {
      setDisplayedEvents(allEvents);
      setError('');
      setLoading(false);
      return undefined;
    }

    const timer = setTimeout(() => {
      loadFilteredEvents(searchQuery, selectedCategory);
    }, 200);

    return () => clearTimeout(timer);
  }, [allEvents, hasFilters, searchQuery, selectedCategory, loadFilteredEvents]);

  const handleConfirmDelete = useCallback(async () => {
    if (!eventToDelete) return;
    const target = eventToDelete;
    setEventToDelete(null);
    setBanner(null);

    try {
      const result = await onDeleteEvent(target._id);
      const removedRegs = result?.deletedRegistrationsCount ?? 0;
      setBanner({
        type: 'success',
        text:
          removedRegs > 0
            ? `Deleted "${target.title}" and ${removedRegs} associated registration${removedRegs === 1 ? '' : 's'}.`
            : `Deleted "${target.title}".`,
      });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err.message || 'Failed to delete event.',
      });
    }
  }, [eventToDelete, onDeleteEvent]);

  const handleCancelDelete = useCallback(() => {
    setEventToDelete(null);
  }, []);

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Events</h1>
          <p className="page-subtitle">
            Add new campus events, search by title, filter by category, or remove existing listings.
          </p>
        </div>
      </div>

      {banner && (
        <div
          className={`alert alert-${banner.type}`}
          role={banner.type === 'error' ? 'alert' : 'status'}
        >
          <div className="alert-content">
            <span aria-hidden="true">{banner.type === 'error' ? '!' : '✓'}</span>
            <span>{banner.text}</span>
          </div>
          <button
            type="button"
            className="alert-dismiss"
            onClick={() => setBanner(null)}
            aria-label="Dismiss message"
          >
            &times;
          </button>
        </div>
      )}

      <div className="split-layout events-layout">
        <EventForm onCreateEvent={onCreateEvent} />
        <EventList
          events={displayedEvents}
          loading={loading}
          error={error}
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          onSearchChange={setSearchQuery}
          onCategoryChange={setSelectedCategory}
          onClearFilters={handleClearFilters}
          onRequestDelete={setEventToDelete}
          onRegisterForEvent={onRegisterForEvent}
        />
      </div>

      <ConfirmDialog
        open={Boolean(eventToDelete)}
        title="Delete this event?"
        message={
          eventToDelete
            ? `Are you sure you want to permanently delete "${eventToDelete.title}"?`
            : ''
        }
        warning={
          eventToDelete && (eventToDelete.registeredCount ?? 0) > 0
            ? `This will also remove ${eventToDelete.registeredCount} student registration${eventToDelete.registeredCount === 1 ? '' : 's'} linked to this event.`
            : undefined
        }
        confirmLabel="Delete Event"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
