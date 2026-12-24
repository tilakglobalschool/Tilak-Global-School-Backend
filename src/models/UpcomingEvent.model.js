/**
 * UpcomingEvent model
 * Stores the three independently editable upcoming event cards.
 * Stable slotKey links to the imageSlots registry for image assignment.
 */
import mongoose from 'mongoose';
const { Schema, model } = mongoose;

export const EVENT_CATEGORIES = [
  'Academic', 'Examinations', 'Sports', 'Cultural',
  'Activities', 'Celebration', 'Competition', 'Workshop', 'Other',
];

export const DATE_STATUSES = ['confirmed', 'tentative', 'tba'];

const upcomingEventSchema = new Schema(
  {
    // Stable identifier — never changes even if title/order changes
    // Matches imageSlots.upcomingEvents slot key
    slotKey: {
      type:     String,
      required: true,
      unique:   true,
      trim:     true,
    },
    title: {
      type:      String,
      required:  [true, 'Title is required'],
      trim:      true,
      maxlength: [200, 'Title must be 200 characters or less'],
    },
    category: {
      type: String,
      enum: { values: EVENT_CATEGORIES, message: '{VALUE} is not a valid category' },
      default: 'Academic',
    },
    shortDescription: {
      type:      String,
      trim:      true,
      maxlength: [500, 'Short description must be 500 characters or less'],
      default:   '',
    },
    dateStatus: {
      type:    String,
      enum:    { values: DATE_STATUSES, message: '{VALUE} is not a valid date status' },
      default: 'tba',
    },
    // ISO date — only used when dateStatus = 'confirmed'
    eventDate: {
      type:    Date,
      default: null,
    },
    // Custom display label for tentative/tba dates e.g. "April (Date TBC)"
    dateLabel: {
      type:    String,
      trim:    true,
      default: '',
    },
    // Display position (1, 2, 3)
    displayOrder: {
      type:    Number,
      default: 1,
      min:     1,
      max:     10,
    },
    status: {
      type:    String,
      enum:    { values: ['published', 'draft'], message: '{VALUE} is not a valid status' },
      default: 'published',
    },
    updatedBy: {
      type:    Schema.Types.ObjectId,
      ref:     'AdminUser',
      default: null,
    },
  },
  { timestamps: true, versionKey: false }
);

upcomingEventSchema.index({ displayOrder: 1 });
upcomingEventSchema.index({ status: 1 });

const UpcomingEvent = model('UpcomingEvent', upcomingEventSchema);
export default UpcomingEvent;
