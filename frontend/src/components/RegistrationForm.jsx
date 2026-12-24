import { useEffect, useMemo, useRef, useState } from 'react';
import { formatDate, getCategoryClass } from '../utils/formatters.js';
import { attachAccessibleValidation } from '../utils/formValidation.js';

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'AI & Data Science',
  'MCA',
  'MBA',
];

const INITIAL_FORM = {
  studentName: '',
  rollNumber: '',
  email: '',
  department: '',
  eventId: '',
};

export default function RegistrationForm({
  events,
  preselectedEventId,
  onClearPreselection,
  onCreateRegistration,
  onNavigateToEvents,
  onNavigateToRegistrations,
}) {
  const formRef = useRef(null);
  const [formData, setFormData] = useState({
    ...INITIAL_FORM,
    eventId: preselectedEventId || '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => attachAccessibleValidation(formRef.current), []);

  useEffect(() => {
    if (preselectedEventId) {
      setFormData((prev) => ({ ...prev, eventId: preselectedEventId }));
      onClearPreselection?.();
    }
  }, [preselectedEventId, onClearPreselection]);

  const selectedEvent = useMemo(
    () => events.find((ev) => ev._id === formData.eventId) || null,
    [events, formData.eventId]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatusMessage(null);

    if (!formRef.current.checkValidity()) {
      formRef.current.reportValidity();
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        studentName: formData.studentName.trim(),
        rollNumber: formData.rollNumber.trim().toUpperCase(),
        email: formData.email.trim().toLowerCase(),
        department: formData.department.trim(),
        eventId: formData.eventId,
      };

      const saved = await onCreateRegistration(payload);
      const eventTitle = saved?.eventId?.title || selectedEvent?.title || 'the selected event';
      setFormData(INITIAL_FORM);
      formRef.current?.reset();
      setStatusMessage({
        type: 'success',
        text: `${saved.studentName} (${saved.rollNumber}) registered for "${eventTitle}".`,
      });
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text: error.message || 'Could not complete registration. Please check the details.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasEvents = events.length > 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Registration</h1>
          <p className="page-subtitle">
            Register a student for an available campus event. Duplicate roll numbers for the same event are blocked automatically.
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onNavigateToRegistrations}
          >
            View All Registrations
          </button>
        </div>
      </div>

      {!hasEvents && (
        <div className="alert alert-info" role="status">
          <div className="alert-content">
            <span aria-hidden="true">i</span>
            <span>No events are available yet. Create an event first before registering students.</span>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={onNavigateToEvents}>
            Add Event
          </button>
        </div>
      )}

      <div className="split-layout register-layout">
        <section className="card" aria-labelledby="registration-form-heading">
          <div className="card-header">
            <div>
              <h2 id="registration-form-heading" className="card-title">
                Registration Details
              </h2>
              <p className="card-desc">All fields are required to confirm a seat.</p>
            </div>
          </div>

          {statusMessage && (
            <div
              className={`alert alert-${statusMessage.type}`}
              role={statusMessage.type === 'error' ? 'alert' : 'status'}
            >
              <div className="alert-content">
                <span aria-hidden="true">{statusMessage.type === 'error' ? '!' : '✓'}</span>
                <span>{statusMessage.text}</span>
              </div>
              <button
                type="button"
                className="alert-dismiss"
                onClick={() => setStatusMessage(null)}
                aria-label="Dismiss message"
              >
                &times;
              </button>
            </div>
          )}

          <form
            ref={formRef}
            method="POST"
            action="/api/registrations"
            onSubmit={handleSubmit}
            className="form-stack"
            noValidate
            aria-labelledby="registration-form-heading"
          >
            <div className="form-row-2">
              <div className="field">
                <label htmlFor="student-name">
                  Student Name <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  type="text"
                  id="student-name"
                  name="studentName"
                  required
                  maxLength={120}
                  autoComplete="name"
                  enterKeyHint="next"
                  value={formData.studentName}
                  onChange={handleChange}
                  data-error="student-name-error"
                  placeholder="e.g., Priya Sharma"
                />
                <div id="student-name-error" className="error-msg">
                  <span role="img" aria-label="Error">!</span> Please enter the student&apos;s full name.
                </div>
              </div>

              <div className="field">
                <label htmlFor="roll-number">
                  Roll Number <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <span id="roll-number-hint" className="hint">
                  Stored in uppercase to prevent duplicate entries.
                </span>
                <input
                  type="text"
                  id="roll-number"
                  name="rollNumber"
                  required
                  maxLength={40}
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={formData.rollNumber}
                  onChange={handleChange}
                  aria-describedby="roll-number-hint"
                  data-error="roll-number-error"
                  placeholder="e.g., 25CS104"
                />
                <div id="roll-number-error" className="error-msg">
                  <span role="img" aria-label="Error">!</span> Please enter the student&apos;s roll number.
                </div>
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="student-email">
                  Email Address <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <span id="student-email-hint" className="hint">
                  Format: student@example.edu
                </span>
                <input
                  type="email"
                  id="student-email"
                  name="email"
                  required
                  maxLength={160}
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={formData.email}
                  onChange={handleChange}
                  aria-describedby="student-email-hint"
                  data-error="student-email-error"
                  placeholder="student@campus.edu"
                />
                <div id="student-email-error" className="error-msg">
                  <span role="img" aria-label="Error">!</span> Enter a valid email address (e.g., you@example.com).
                </div>
              </div>

              <div className="field">
                <label htmlFor="student-department">
                  Department <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <span id="student-dept-hint" className="hint">
                  Choose from suggestions or type any department.
                </span>
                <input
                  type="text"
                  id="student-department"
                  name="department"
                  list="department-options"
                  required
                  maxLength={100}
                  enterKeyHint="next"
                  value={formData.department}
                  onChange={handleChange}
                  aria-describedby="student-dept-hint"
                  data-error="student-dept-error"
                  placeholder="e.g., Computer Science & Engineering"
                />
                <datalist id="department-options">
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept} />
                  ))}
                </datalist>
                <div id="student-dept-error" className="error-msg">
                  <span role="img" aria-label="Error">!</span> Please enter the student&apos;s department.
                </div>
              </div>
            </div>

            <div className="field">
              <label htmlFor="registration-event">
                Select Event <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <select
                id="registration-event"
                name="eventId"
                required
                value={formData.eventId}
                onChange={handleChange}
                data-error="registration-event-error"
              >
                <option value="">-- Choose an available campus event --</option>
                {events.map((ev) => {
                  const registered = ev.registeredCount ?? 0;
                  const seatsLeft = Math.max(0, ev.maxParticipants - registered);
                  const isFull = seatsLeft === 0;
                  return (
                    <option key={ev._id} value={ev._id} disabled={isFull}>
                      {ev.title} — {formatDate(ev.eventDate)} ({isFull ? 'Full' : `${seatsLeft} seats left`})
                    </option>
                  );
                })}
              </select>
              <div id="registration-event-error" className="error-msg">
                <span role="img" aria-label="Error">!</span> Please select an event from the list.
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || !hasEvents}
            >
              {isSubmitting ? 'Registering Student...' : 'Complete Registration'}
            </button>
          </form>
        </section>

        <aside className="card sticky-panel" aria-labelledby="event-summary-heading">
          <div className="card-header">
            <div>
              <h2 id="event-summary-heading" className="card-title">
                Selected Event Summary
              </h2>
              <p className="card-desc">Live schedule and seat availability.</p>
            </div>
          </div>

          {selectedEvent ? (
            <div>
              <span className={`badge ${getCategoryClass(selectedEvent.category)}`}>
                {selectedEvent.category}
              </span>
              <h3 className="event-title" style={{ marginTop: '0.65rem' }}>
                {selectedEvent.title}
              </h3>
              <p className="event-desc" style={{ marginTop: '0.4rem' }}>
                {selectedEvent.description}
              </p>

              <dl className="summary-detail-list">
                <div>
                  <dt>Date</dt>
                  <dd>{formatDate(selectedEvent.eventDate)}</dd>
                </div>
                <div>
                  <dt>Venue</dt>
                  <dd>{selectedEvent.venue}</dd>
                </div>
                <div>
                  <dt>Registered</dt>
                  <dd>
                    {selectedEvent.registeredCount ?? 0} / {selectedEvent.maxParticipants}
                  </dd>
                </div>
                <div>
                  <dt>Seats Remaining</dt>
                  <dd>
                    {Math.max(0, selectedEvent.maxParticipants - (selectedEvent.registeredCount ?? 0))}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '1.75rem 1rem' }}>
              <h3>No event selected</h3>
              <p style={{ marginBottom: 0 }}>
                Select an event in the form to preview its date, venue, and available seats.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
