import { Router } from 'express';
import {
  createEvent,
  getAllEvents,
  deleteEvent,
} from '../controllers/event.controller.js';

const router = Router();

router.post('/', createEvent);
router.get('/', getAllEvents);
router.delete('/:id', deleteEvent);

export default router;
