import {
  EVENT_CATEGORIES,
  formatDate,
  getCategoryClass,
  isUpcomingEvent,
} from '../utils/formatters.js';

export default function Dashboard({
  events,
  registrations,
  health,
  loading,
  error,
  onNavigate,
  onRegisterForEvent,
}) {
  const totalEvents = events.length;
  const totalRegistrations = registrations.length;
  const totalCapacity = events.reduce((sum, ev) => sum + (ev.maxParticipants || 0), 0);
  const upcomingEvents = events.filter((ev) => isUpcomingEvent(ev.eventDate));

  const categoryCounts = EVENT_CATEGORIES.map((category) => ({
    category,
    count: events.filter((ev) => ev.category === category).length,
  }));

  const recentRegistrations = registrations.slice(0, 5);
  const previewEvents = (upcomingEvents.length > 0 ? upcomingEvents : events).slice(0, 4);

  const dbConnected = health?.database === 'connected';
  const statusLabel = health
    ? dbConnected
      ? `API Online · ${health.dbName || 'CampusEventDB'}`
      : `API Online · DB ${health.database}`
    : loading
      ? 'Checking backend...'
      : 'Backend Offline';
  const statusTone = health
    ? dbConnected
      ? ' is-ok'
      : ' is-error'
    : loading
      ? ''
      : ' is-error';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Campus Event Dashboard</h1>
          <p className="page-subtitle">
            Monitor campus events, capacity usage, and student registrations backed by MongoDB.
          </p>
        </div>
        <div className="header-actions">
          <span
            className={`status-pill${statusTone}`}
            role="status"
          >
            <span className="status-dot" aria-hidden="true" />
            {statusLabel}
          </span>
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

      <section className="kpi-grid" aria-label="Key statistics">
        <article className="kpi-card is-primary">
          <span className="kpi-label">Total Events</span>
          <span className="kpi-value">{loading ? '—' : totalEvents}</span>
          <span className="kpi-meta">{upcomingEvents.length} upcoming on schedule</span>
        </article>

        <article className="kpi-card is-primary">
          <span className="kpi-label">Total Registrations</span>
          <span className="kpi-value">{loading ? '—' : totalRegistrations}</span>
          <span className="kpi-meta">
            {totalCapacity > 0
              ? `${Math.round((totalRegistrations / totalCapacity) * 100)}% of total seat capacity filled`
              : 'No events scheduled yet'}
          </span>
        </article>

        <article className="kpi-card">
          <span className="kpi-label">Total Seat Capacity</span>
          <span className="kpi-value">{loading ? '—' : totalCapacity}</span>
          <span className="kpi-meta">
            {Math.max(0, totalCapacity - totalRegistrations)} seats open across events
          </span>
        </article>

        <article className="kpi-card">
          <span className="kpi-label">Event Categories</span>
          <span className="kpi-value">
            {loading ? '—' : categoryCounts.filter((c) => c.count > 0).length}
          </span>
          <span className="kpi-meta">of {EVENT_CATEGORIES.length} active categories</span>
        </article>
      </section>

      <div className="dashboard-grid">
        <section className="card" aria-labelledby="upcoming-events-heading">
          <div className="card-header">
            <div>
              <h2 id="upcoming-events-heading" className="card-title">
                {upcomingEvents.length > 0 ? 'Upcoming Events' : 'Recent Events'}
              </h2>
              <p className="card-desc">Quickly review scheduled sessions or register a student.</p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('/events')}
            >
              Manage Events
            </button>
          </div>

          {loading ? (
            <div className="loading-state">Loading dashboard summary...</div>
          ) : previewEvents.length === 0 ? (
            <div className="empty-state">
              <h3>No events added yet</h3>
              <p>Create your first campus event to start accepting student registrations.</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate('/events')}
              >
                Add First Event
              </button>
            </div>
          ) : (
            <ul className="mini-list">
              {previewEvents.map((ev) => {
                const isFull = (ev.registeredCount ?? 0) >= ev.maxParticipants;
                return (
                  <li key={ev._id} className="mini-item">
                    <div className="mini-item-main">
                      <p className="mini-item-title">{ev.title}</p>
                      <p className="mini-item-sub">
                        {formatDate(ev.eventDate)} &middot; {ev.venue} &middot;{' '}
                        {ev.registeredCount ?? 0}/{ev.maxParticipants} registered
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                      <span className={`badge ${getCategoryClass(ev.category)}`}>
                        {ev.category}
                      </span>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={isFull}
                        onClick={() => onRegisterForEvent(ev._id)}
                      >
                        {isFull ? 'Full' : 'Register'}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div style={{ display: 'grid', gap: '1.25rem' }}>
          <section className="card" aria-labelledby="category-breakdown-heading">
            <div className="card-header">
              <div>
                <h2 id="category-breakdown-heading" className="card-title">
                  Events by Category
                </h2>
                <p className="card-desc">Distribution across Workshop, Seminar, Hackathon &amp; Competition.</p>
              </div>
            </div>

            <div className="category-bars">
              {categoryCounts.map(({ category, count }) => {
                const pct = totalEvents > 0 ? Math.round((count / totalEvents) * 100) : 0;
                return (
                  <div key={category} className="category-bar-row">
                    <div className="category-bar-head">
                      <span style={{ fontWeight: 600 }}>{category}</span>
                      <span style={{ color: 'var(--color-ink-muted)', fontVariantNumeric: 'tabular-nums' }}>
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="category-bar-track" aria-hidden="true">
                      <div
                        className={`category-bar-fill ${category.toLowerCase()}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card" aria-labelledby="recent-regs-heading">
            <div className="card-header">
              <div>
                <h2 id="recent-regs-heading" className="card-title">
                  Recent Registrations
                </h2>
                <p className="card-desc">Latest students enrolled across events.</p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('/registrations')}
              >
                View All
              </button>
            </div>

            {loading ? (
              <div className="loading-state">Loading...</div>
            ) : recentRegistrations.length === 0 ? (
              <div className="empty-state" style={{ padding: '1.5rem 1rem' }}>
                <p>No registrations recorded yet.</p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onNavigate('/register')}
                >
                  Register a Student
                </button>
              </div>
            ) : (
              <ul className="mini-list">
                {recentRegistrations.map((reg) => (
                  <li key={reg._id} className="mini-item">
                    <div className="mini-item-main">
                      <p className="mini-item-title">{reg.studentName}</p>
                      <p className="mini-item-sub">
                        {reg.eventId?.title || 'Event removed'} &middot; {reg.department}
                      </p>
                    </div>
                    <span className="code-pill">{reg.rollNumber}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
