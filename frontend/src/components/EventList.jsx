import {
  EVENT_CATEGORIES,
  formatDate,
  getCategoryClass,
  getDateBadge,
} from '../utils/formatters.js';

export default function EventList({
  events,
  loading,
  error,
  searchQuery,
  selectedCategory,
  onSearchChange,
  onCategoryChange,
  onClearFilters,
  onRequestDelete,
  onRegisterForEvent,
}) {
  const hasFilters = Boolean(searchQuery.trim() || selectedCategory);

  return (
    <section className="card" aria-labelledby="event-list-heading">
      <div className="card-header">
        <div>
          <h2 id="event-list-heading" className="card-title">
            Available Campus Events
          </h2>
          <p className="card-desc">
            {loading ? 'Loading events...' : `${events.length} event${events.length === 1 ? '' : 's'} shown`}
          </p>
        </div>
      </div>

      <search className="toolbar">
        <div className="search-row">
          <div className="search-input-wrap">
            <label htmlFor="event-search-input" className="visually-hidden">
              Search events by title
            </label>
            <input
              type="search"
              id="event-search-input"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search events by title..."
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
            />
          </div>
          {hasFilters && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onClearFilters}
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="filter-chips" role="group" aria-label="Filter events by category">
          <button
            type="button"
            className="chip-btn"
            aria-pressed={selectedCategory === ''}
            onClick={() => onCategoryChange('')}
          >
            All
          </button>
          {EVENT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className="chip-btn"
              aria-pressed={selectedCategory === category}
              onClick={() => onCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </search>

      {error && (
        <div className="alert alert-error" role="alert">
          <div className="alert-content">
            <span aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {loading ? (
        <div className="loading-state" role="status">
          Fetching campus events...
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <h3>{hasFilters ? 'No matching events found' : 'No campus events yet'}</h3>
          <p>
            {hasFilters
              ? 'Try clearing your search term or selecting a different category.'
              : 'Add your first workshop, seminar, hackathon, or competition using the form.'}
          </p>
          {hasFilters && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClearFilters}>
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="events-grid">
          {events.map((ev) => {
            const badge = getDateBadge(ev.eventDate);
            const registered = ev.registeredCount ?? 0;
            const max = ev.maxParticipants ?? 1;
            const fillPct = Math.min(100, Math.round((registered / max) * 100));
            const isFull = registered >= max;

            return (
              <article key={ev._id} className="event-card">
                <div className="event-date-box" aria-hidden="true">
                  <span className="event-date-month">{badge.month}</span>
                  <span className="event-date-day">{badge.day}</span>
                </div>

                <div className="event-body">
                  <div className="event-top">
                    <span className={`badge ${getCategoryClass(ev.category)}`}>
                      {ev.category}
                    </span>
                    <span className="hint">{formatDate(ev.eventDate)}</span>
                  </div>

                  <h3 className="event-title">{ev.title}</h3>
                  <p className="event-desc">{ev.description}</p>

                  <div className="event-meta-row">
                    <span>
                      <strong>Venue:</strong> {ev.venue}
                    </span>
                    <span>
                      <strong>Capacity:</strong> {max} seats
                    </span>
                  </div>

                  <div className="capacity-wrap">
                    <div className="capacity-head">
                      <span>
                        {registered} / {max} registered
                      </span>
                      <span>
                        {isFull ? 'Event full' : `${max - registered} seats left`}
                      </span>
                    </div>
                    <div className="capacity-track" aria-hidden="true">
                      <div
                        className={`capacity-fill${isFull ? ' is-full' : ''}`}
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="event-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onRegisterForEvent(ev._id)}
                      disabled={isFull}
                    >
                      {isFull ? 'Full' : 'Register Student'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => onRequestDelete(ev)}
                    >
                      Delete Event
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
