import mongoose from 'mongoose';
import Event, { EVENT_CATEGORIES } from '../models/Event.js';
import Registration from '../models/Registration.js';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// POST /api/events - Add a new event
export const createEvent = async (req, res) => {
  try {
    const { title, description, category, venue, eventDate, maxParticipants } = req.body ?? {};

    const missingFields = [];
    if (!title || !String(title).trim()) missingFields.push('title');
    if (!description || !String(description).trim()) missingFields.push('description');
    if (!category || !String(category).trim()) missingFields.push('category');
    if (!venue || !String(venue).trim()) missingFields.push('venue');
    if (!eventDate) missingFields.push('eventDate');
    if (maxParticipants === undefined || maxParticipants === null || maxParticipants === '') {
      missingFields.push('maxParticipants');
    }

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `All fields are required. Missing: ${missingFields.join(', ')}.`,
      });
    }

    const trimmedCategory = String(category).trim();
    if (!EVENT_CATEGORIES.includes(trimmedCategory)) {
      return res.status(400).json({
        message: `Invalid category. Choose one of: ${EVENT_CATEGORIES.join(', ')}.`,
      });
    }

    const parsedDate = new Date(eventDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Please provide a valid eventDate.' });
    }

    const parsedMax = Number(maxParticipants);
    if (!Number.isInteger(parsedMax) || parsedMax < 1) {
      return res.status(400).json({
        message: 'maxParticipants must be a whole number greater than or equal to 1.',
      });
    }

    const event = await Event.create({
      title: String(title).trim(),
      description: String(description).trim(),
      category: trimmedCategory,
      venue: String(venue).trim(),
      eventDate: parsedDate,
      maxParticipants: parsedMax,
    });

    return res.status(201).json({
      ...event.toObject(),
      registeredCount: 0,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(' ') });
    }
    console.error('Error creating event:', error);
    return res.status(500).json({ message: 'Failed to create event.' });
  }
};

// GET /api/events - Get all events (supports optional ?search= or ?title= and ?category=)
export const getAllEvents = async (req, res) => {
  try {
    const searchQuery = String(req.query.search ?? req.query.title ?? '').trim();
    const categoryQuery = String(req.query.category ?? '').trim();

    const filter = {};
    if (searchQuery) {
      filter.title = { $regex: escapeRegex(searchQuery), $options: 'i' };
    }
    if (categoryQuery && EVENT_CATEGORIES.includes(categoryQuery)) {
      filter.category = categoryQuery;
    }

    const [events, counts] = await Promise.all([
      Event.find(filter).sort({ eventDate: 1, createdAt: -1 }).lean(),
      Registration.aggregate([
        { $group: { _id: '$eventId', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(counts.map((item) => [String(item._id), item.count]));
    const eventsWithCounts = events.map((event) => ({
      ...event,
      registeredCount: countMap.get(String(event._id)) ?? 0,
    }));

    return res.status(200).json(eventsWithCounts);
  } catch (error) {
    console.error('Error fetching events:', error);
    return res.status(500).json({ message: 'Failed to fetch events.' });
  }
};

// DELETE /api/events/:id - Delete an event and its associated registrations
export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID.' });
    }

    const deletedEvent = await Event.findByIdAndDelete(id);
    if (!deletedEvent) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    const { deletedCount } = await Registration.deleteMany({ eventId: deletedEvent._id });

    return res.status(200).json({
      message: 'Event deleted successfully.',
      deletedEventId: deletedEvent._id,
      deletedRegistrationsCount: deletedCount ?? 0,
    });
  } catch (error) {
    console.error('Error deleting event:', error);
    return res.status(500).json({ message: 'Failed to delete event.' });
  }
};
