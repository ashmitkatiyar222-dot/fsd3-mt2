import { useMemo, useState } from 'react';
import { formatDate, formatDateTime, getCategoryClass } from '../utils/formatters.js';

export default function Registrations({
  events,
  registrations,
  loading,
  error,
  onNavigateToRegister,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('');

  const filteredRegistrations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return registrations.filter((reg) => {
      if (selectedEventId && String(reg.eventId?._id || '') !== selectedEventId) {
        return false;
      }
      if (!query) return true;
      return [
        reg.studentName,
        reg.rollNumber,
        reg.email,
        reg.department,
        reg.eventId?.title,
        reg.eventId?.category,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [registrations, searchQuery, selectedEventId]);

  const hasFilters = Boolean(searchQuery.trim() || selectedEventId);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">View Registrations</h1>
          <p className="page-subtitle">
            Complete directory of registered students along with the campus event they selected.
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onNavigateToRegister}
          >
            Register Student
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <div className="alert-content">
            <span aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      <section className="card" aria-label="Registered students directory">
        <search className="toolbar">
          <div className="search-row">
            <div className="search-input-wrap">
              <label htmlFor="registration-search" className="visually-hidden">
                Search registrations by student name, roll number, email, department, or event
              </label>
              <input
                type="search"
                id="registration-search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by student, roll number, email, or event..."
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
              />
            </div>

            <div style={{ flex: '0 1 260px' }}>
              <label htmlFor="registration-event-filter" className="visually-hidden">
                Filter registrations by event
              </label>
              <select
                id="registration-event-filter"
                className="filter-select"
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
              >
                <option value="">All Events ({events.length})</option>
                {events.map((ev) => (
                  <option key={ev._id} value={ev._id}>
                    {ev.title} ({ev.registeredCount ?? 0})
                  </option>
                ))}
              </select>
            </div>

            {hasFilters && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedEventId('');
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        </search>

        {loading ? (
          <div className="loading-state" role="status">
            Loading registrations...
          </div>
        ) : filteredRegistrations.length === 0 ? (
          <div className="empty-state">
            <h3>{hasFilters ? 'No matching registrations' : 'No student registrations yet'}</h3>
            <p>
              {hasFilters
                ? 'Try adjusting your search query or event filter.'
                : 'Register students for available events to see them listed here.'}
            </p>
            {!hasFilters && (
              <button type="button" className="btn btn-primary btn-sm" onClick={onNavigateToRegister}>
                Register First Student
              </button>
            )}
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="registrations-table-caption"
            className="table-wrapper"
          >
            <table className="data-table registrations-table">
              <caption id="registrations-table-caption">
                Showing {filteredRegistrations.length} of {registrations.length} student registration
                {registrations.length === 1 ? '' : 's'}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Student Name</th>
                  <th scope="col">Roll Number</th>
                  <th scope="col">Email</th>
                  <th scope="col">Department</th>
                  <th scope="col">Selected Event</th>
                  <th scope="col">Schedule &amp; Venue</th>
                  <th scope="col">Registered On</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegistrations.map((reg) => {
                  const ev = reg.eventId;
                  return (
                    <tr key={reg._id}>
                      <th scope="row">{reg.studentName}</th>
                      <td>
                        <span className="code-pill">{reg.rollNumber}</span>
                      </td>
                      <td>{reg.email}</td>
                      <td>{reg.department}</td>
                      <td>
                        {ev ? (
                          <div>
                            <div style={{ fontWeight: 700 }}>{ev.title}</div>
                            <span
                              className={`badge ${getCategoryClass(ev.category)}`}
                              style={{ marginTop: '0.25rem' }}
                            >
                              {ev.category}
                            </span>
                          </div>
                        ) : (
                          <span className="hint">Event deleted</span>
                        )}
                      </td>
                      <td>
                        {ev ? (
                          <>
                            <span>{formatDate(ev.eventDate)}</span>
                            <span className="cell-sub">{ev.venue}</span>
                          </>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>{formatDateTime(reg.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
