/**
 * seedUpcomingEvents.js
 * Idempotent — creates the 3 upcoming event records only if they don't exist.
 * Run: node src/seed/seedUpcomingEvents.js
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import UpcomingEvent from '../models/UpcomingEvent.model.js';

const EVENTS = [
  {
    slotKey:          'upcoming-new-session',
    title:            'New Academic Session',
    category:         'Academic',
    shortDescription: 'The new academic session is expected to commence in April. All students are requested to report with required stationery and uniforms on the first day.',
    dateStatus:       'tentative',
    dateLabel:        'April (Date TBC)',
    displayOrder:     1,
    status:           'published',
  },
  {
    slotKey:          'upcoming-exams',
    title:            'School Examination Schedule',
    category:         'Examinations',
    shortDescription: 'Periodic and final examinations for all classes will be scheduled and communicated through the school notice board and parent communication.',
    dateStatus:       'tba',
    dateLabel:        'Date TBC — as per school schedule',
    displayOrder:     2,
    status:           'published',
  },
  {
    slotKey:          'upcoming-sports-day',
    title:            'Sports Day',
    category:         'Sports',
    shortDescription: 'Annual Sports Day will feature track and field events, team sports, and friendly competitions for students of all stages. Parents are welcome to attend.',
    dateStatus:       'tba',
    dateLabel:        'Date TBC — to be announced',
    displayOrder:     3,
    status:           'published',
  },
];

await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
console.log('✅ Connected\n');

let created = 0, skipped = 0;
for (const e of EVENTS) {
  const existing = await UpcomingEvent.findOne({ slotKey: e.slotKey });
  if (existing) { console.log(`⏭️  Exists: ${e.title}`); skipped++; continue; }
  await UpcomingEvent.create(e);
  console.log(`✅ Created: ${e.title}`);
  created++;
}

console.log(`\nCreated: ${created} | Skipped: ${skipped}`);
await mongoose.disconnect();
