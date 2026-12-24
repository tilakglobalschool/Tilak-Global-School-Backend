/**
 * Upcoming Events Controller
 *
 * Public:
 *   GET /api/upcoming-events          — published events ordered by displayOrder
 *
 * Admin:
 *   GET   /api/admin/upcoming-events           — all events (incl. draft)
 *   PATCH /api/admin/upcoming-events/:id       — update event fields
 *   PATCH /api/admin/upcoming-events/:id/status — toggle published/draft
 *   PATCH /api/admin/upcoming-events/reorder   — update displayOrder
 */
import UpcomingEvent from '../models/UpcomingEvent.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError }     from '../utils/AppError.js';
import { logActivity }  from '../utils/activityLogger.js';
import { sendSuccess }  from '../utils/response.js';

// ── PUBLIC ────────────────────────────────────────────────────────────────────
export const getPublicUpcomingEvents = asyncHandler(async (req, res) => {
  const events = await UpcomingEvent.find({ status: 'published' })
    .select('-updatedBy')
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();
  return sendSuccess(res, { message: 'Upcoming events retrieved.', data: { events } });
});

// ── ADMIN ─────────────────────────────────────────────────────────────────────
export const listEvents = asyncHandler(async (req, res) => {
  const events = await UpcomingEvent.find({})
    .sort({ displayOrder: 1 })
    .lean();
  return sendSuccess(res, { message: 'Events retrieved.', data: { events } });
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await UpcomingEvent.findById(req.params.id);
  if (!event) throw new AppError('Event not found.', 404);

  const allowed = [
    'title', 'category', 'shortDescription',
    'dateStatus', 'eventDate', 'dateLabel', 'displayOrder',
  ];
  const changes = [];
  for (const f of allowed) {
    if (req.body[f] !== undefined) {
      event[f] = f === 'eventDate' && req.body[f]
        ? new Date(req.body[f])
        : req.body[f];
      changes.push(f);
    }
  }

  if (changes.length === 0) {
    return sendSuccess(res, { message: 'No changes.', data: { event } });
  }
  event.updatedBy = req.admin.id;
  await event.save();

  await logActivity({
    admin:       req.admin,
    action:      'update',
    module:      'content',
    targetId:    event._id.toString(),
    targetLabel: event.title,
    detail:      `Updated upcoming event: ${changes.join(', ')}`,
  });

  return sendSuccess(res, { message: 'Event updated.', data: { event } });
});

export const toggleStatus = asyncHandler(async (req, res) => {
  const event = await UpcomingEvent.findById(req.params.id);
  if (!event) throw new AppError('Event not found.', 404);

  const { status } = req.body;
  if (!['published', 'draft'].includes(status)) {
    throw new AppError('Status must be published or draft.', 422);
  }
  event.status    = status;
  event.updatedBy = req.admin.id;
  await event.save();

  await logActivity({
    admin:       req.admin,
    action:      'update',
    module:      'content',
    targetId:    event._id.toString(),
    targetLabel: event.title,
    detail:      `Status changed to ${status}`,
  });

  return sendSuccess(res, { message: `Event ${status}.`, data: { event } });
});

export const reorderEvents = asyncHandler(async (req, res) => {
  const { order } = req.body; // [{ id, displayOrder }]
  if (!Array.isArray(order)) throw new AppError('order must be an array.', 422);

  await Promise.all(order.map(({ id, displayOrder }) =>
    UpcomingEvent.findByIdAndUpdate(id, { displayOrder })
  ));

  return sendSuccess(res, { message: 'Events reordered.' });
});
