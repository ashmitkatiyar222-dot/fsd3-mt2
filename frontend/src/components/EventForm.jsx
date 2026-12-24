import { useEffect, useRef, useState } from 'react';
import { EVENT_CATEGORIES } from '../utils/formatters.js';
import { attachAccessibleValidation } from '../utils/formValidation.js';

const INITIAL_FORM = {
  title: '',
  description: '',
  category: '',
  venue: '',
  eventDate: '',
  maxParticipants: '',
};

export default function EventForm({ onCreateEvent }) {
  const formRef = useRef(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categoryError, setCategoryError] = useState('');
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => attachAccessibleValidation(formRef.current), []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'category' && value) {
      setCategoryError('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatusMessage(null);

    const missingCategory = !formData.category;
    if (missingCategory) {
      setCategoryError('Please select one event category.');
    }

    if (!formRef.current.checkValidity()) {
      formRef.current.reportValidity();
      return;
    }

    if (missingCategory) {
      formRef.current?.querySelector('input[name="category"]')?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        venue: formData.venue.trim(),
        eventDate: formData.eventDate,
        maxParticipants: Number(formData.maxParticipants),
      };

      const created = await onCreateEvent(payload);
      setFormData(INITIAL_FORM);
      setCategoryError('');
      formRef.current?.reset();
      setStatusMessage({
        type: 'success',
        text: `Event "${created.title}" has been added successfully.`,
      });
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text: error.message || 'Could not create event. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="card sticky-panel" aria-labelledby="add-event-heading">
      <div className="card-header">
        <div>
          <h2 id="add-event-heading" className="card-title">
            Add New Event
          </h2>
          <p className="card-desc">
            All fields are mandatory. Events are saved directly to MongoDB.
          </p>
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
        action="/api/events"
        onSubmit={handleSubmit}
        className="form-stack"
        noValidate
        aria-labelledby="add-event-heading"
      >
        <div className="field">
          <label htmlFor="event-title">
            Event Title <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <span id="event-title-hint" className="hint">
            Clear title up to 120 characters.
          </span>
          <input
            type="text"
            id="event-title"
            name="title"
            required
            maxLength={120}
            enterKeyHint="next"
            value={formData.title}
            onChange={handleChange}
            aria-describedby="event-title-hint"
            data-error="event-title-error"
            placeholder="e.g., Full Stack React Bootcamp"
          />
          <div id="event-title-error" className="error-msg">
            <span role="img" aria-label="Error">!</span> Please enter an event title (max 120 characters).
          </div>
        </div>

        <fieldset className="radio-fieldset" aria-describedby={categoryError ? 'event-category-error' : undefined}>
          <legend>
            Category <span className="required-mark" aria-hidden="true">*</span>
          </legend>
          <div className="radio-grid">
            {EVENT_CATEGORIES.map((category) => (
              <label key={category} className="radio-option">
                <input
                  type="radio"
                  name="category"
                  value={category}
                  checked={formData.category === category}
                  onChange={handleChange}
                  required
                />
                <span>{category}</span>
              </label>
            ))}
          </div>
          {categoryError && (
            <div id="event-category-error" className="error-msg" style={{ display: 'block' }} role="alert">
              <span role="img" aria-label="Error">!</span> {categoryError}
            </div>
          )}
        </fieldset>

        <div className="field">
          <label htmlFor="event-description">
            Description <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <span id="event-desc-hint" className="hint">
            Brief overview, prerequisites, or agenda (max 1000 characters).
          </span>
          <textarea
            id="event-description"
            name="description"
            required
            maxLength={1000}
            value={formData.description}
            onChange={handleChange}
            aria-describedby="event-desc-hint"
            data-error="event-desc-error"
            placeholder="Describe what students will learn or build..."
          />
          <div id="event-desc-error" className="error-msg">
            <span role="img" aria-label="Error">!</span> Please enter a brief description for the event.
          </div>
        </div>

        <div className="field">
          <label htmlFor="event-venue">
            Venue <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            type="text"
            id="event-venue"
            name="venue"
            required
            maxLength={200}
            enterKeyHint="next"
            value={formData.venue}
            onChange={handleChange}
            data-error="event-venue-error"
            placeholder="e.g., Auditorium B, Main Block"
          />
          <div id="event-venue-error" className="error-msg">
            <span role="img" aria-label="Error">!</span> Please specify the venue for the event.
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="event-date">
              Event Date <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              type="date"
              id="event-date"
              name="eventDate"
              required
              value={formData.eventDate}
              onChange={handleChange}
              data-error="event-date-error"
            />
            <div id="event-date-error" className="error-msg">
              <span role="img" aria-label="Error">!</span> Please pick a valid event date.
            </div>
          </div>

          <div className="field">
            <label htmlFor="event-max-participants">
              Max Participants <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              type="number"
              id="event-max-participants"
              name="maxParticipants"
              required
              min={1}
              step={1}
              inputMode="numeric"
              enterKeyHint="done"
              value={formData.maxParticipants}
              onChange={handleChange}
              data-error="event-max-error"
              placeholder="e.g., 100"
            />
            <div id="event-max-error" className="error-msg">
              <span role="img" aria-label="Error">!</span> Enter a whole number of at least 1.
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving Event...' : 'Add Event'}
        </button>
      </form>
    </section>
  );
}
