import { Router } from 'express';
import {
  getPublicUpcomingEvents, listEvents,
  updateEvent, toggleStatus, reorderEvents,
} from '../controllers/upcomingEvent.controller.js';
import { authenticate }      from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/role.middleware.js';

export const publicUpcomingEventsRouter = Router();
publicUpcomingEventsRouter.get('/', getPublicUpcomingEvents);

export const adminUpcomingEventsRouter = Router();
adminUpcomingEventsRouter.use(authenticate);
adminUpcomingEventsRouter.get('/',        requirePermission('content', 'view'),  listEvents);
adminUpcomingEventsRouter.patch('/reorder', requirePermission('content', 'edit'), reorderEvents);
adminUpcomingEventsRouter.patch('/:id',   requirePermission('content', 'edit'),  updateEvent);
adminUpcomingEventsRouter.patch('/:id/status', requirePermission('content', 'edit'), toggleStatus);
