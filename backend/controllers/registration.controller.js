import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/registrations - Register a student for an event
export const createRegistration = async (req, res) => {
  try {
    const { studentName, rollNumber, email, department, eventId } = req.body ?? {};

    const missingFields = [];
    if (!studentName || !String(studentName).trim()) missingFields.push('studentName');
    if (!rollNumber || !String(rollNumber).trim()) missingFields.push('rollNumber');
    if (!email || !String(email).trim()) missingFields.push('email');
    if (!department || !String(department).trim()) missingFields.push('department');
    if (!eventId || !String(eventId).trim()) missingFields.push('eventId');

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `All fields are required. Missing: ${missingFields.join(', ')}.`,
      });
    }

    const normalizedRollNumber = String(rollNumber).trim().toUpperCase();
    const normalizedEmail = String(email).trim().toLowerCase();
    const trimmedEventId = String(eventId).trim();

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    if (!mongoose.Types.ObjectId.isValid(trimmedEventId)) {
      return res.status(400).json({ message: 'Invalid event ID selected.' });
    }

    const event = await Event.findById(trimmedEventId).lean();
    if (!event) {
      return res.status(404).json({ message: 'Selected event does not exist.' });
    }

    const [existingRegistration, currentCount] = await Promise.all([
      Registration.findOne({ rollNumber: normalizedRollNumber, eventId: event._id }).lean(),
      Registration.countDocuments({ eventId: event._id }),
    ]);

    if (existingRegistration) {
      return res.status(409).json({
        message: `Roll number ${normalizedRollNumber} is already registered for "${event.title}".`,
      });
    }

    if (currentCount >= event.maxParticipants) {
      return res.status(409).json({
        message: `"${event.title}" has reached its maximum capacity of ${event.maxParticipants} participants.`,
      });
    }

    const registration = await Registration.create({
      studentName: String(studentName).trim(),
      rollNumber: normalizedRollNumber,
      email: normalizedEmail,
      department: String(department).trim(),
      eventId: event._id,
    });

    const populated = await Registration.findById(registration._id)
      .populate('eventId', 'title description category venue eventDate maxParticipants')
      .lean();

    return res.status(201).json(populated);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This student is already registered for the selected event.',
      });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(' ') });
    }
    console.error('Error creating registration:', error);
    return res.status(500).json({ message: 'Failed to register student.' });
  }
};

// GET /api/registrations - Get all registrations with populated event details
export const getAllRegistrations = async (req, res) => {
  try {
    const filter = {};
    const eventIdQuery = String(req.query.eventId ?? '').trim();

    if (eventIdQuery) {
      if (!mongoose.Types.ObjectId.isValid(eventIdQuery)) {
        return res.status(400).json({ message: 'Invalid eventId filter.' });
      }
      filter.eventId = eventIdQuery;
    }

    const registrations = await Registration.find(filter)
      .populate('eventId', 'title description category venue eventDate maxParticipants')
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json(registrations);
  } catch (error) {
    console.error('Error fetching registrations:', error);
    return res.status(500).json({ message: 'Failed to fetch registrations.' });
  }
};
