/**
 * restoreChairmanFull.js
 * Restores chairman message and adds subheading block.
 * Run: node src/seed/restoreChairmanFull.js
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import Content from '../models/Content.model.js';

const FULL_MESSAGE = `Dear Parents, Students, and Well-Wishers,

It gives me immense pleasure to welcome you to Tilak Global School, a place where young minds are nurtured, dreams are encouraged, and every child is inspired to discover their true potential.

I firmly believe that education is not merely about acquiring knowledge or achieving academic excellence; it is about shaping character, instilling values, and preparing young individuals to face life's challenges with confidence, compassion, and integrity.

At Tilak Global School, our vision is to create a nurturing and progressive learning environment where tradition meets innovation, knowledge inspires creativity, and values build character. We strive to provide holistic education that promotes intellectual curiosity, emotional well-being, leadership, and a strong sense of social responsibility.

In today's rapidly evolving world, we are committed to embracing modern teaching methodologies and innovative learning experiences while remaining deeply rooted in our cultural heritage and moral values.

I strongly believe that every child possesses unique talents and limitless possibilities. Our responsibility is to recognize those abilities, encourage their growth, and empower each student to become a confident, responsible, and compassionate individual.

Together with our dedicated educators and supportive parents, we aspire to build not just successful students, but thoughtful individuals and responsible citizens who will contribute meaningfully to society and the nation.

Let us continue this beautiful journey of learning, growth, and excellence together.`;

await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
console.log('✅ Connected\n');

// 1. Restore full message
const r1 = await Content.findOneAndUpdate(
  { key: 'about.chairman.fullMessage' },
  { value: FULL_MESSAGE, status: 'published', hasDraft: false, draftValue: null },
  { new: true }
);
console.log('✅ fullMessage restored. Length:', r1?.value?.length);

// 2. Add subheading block if missing
const existing = await Content.findOne({ key: 'about.chairman.subheading' });
if (!existing) {
  await Content.create({
    key:         'about.chairman.subheading',
    page:        'about',
    section:     'chairman',
    label:       "Chairman's Message Sub-heading",
    type:        'text',
    value:       'A Vision for Excellence, A Commitment to Values',
    status:      'published',
    hasDraft:    false,
    draftValue:  null,
  });
  console.log('✅ subheading block created');
} else {
  console.log('⏭️  subheading block already exists:', existing.value?.substring(0,50));
}

await mongoose.disconnect();
console.log('\n✅ Done.');
