import { Router } from 'express';
import {
  createRegistration,
  getAllRegistrations,
} from '../controllers/registration.controller.js';

const router = Router();

router.post('/', createRegistration);
router.get('/', getAllRegistrations);

export default router;
