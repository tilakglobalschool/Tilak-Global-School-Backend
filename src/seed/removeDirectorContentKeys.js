/**
 * removeDirectorContentKeys.js
 * Removes director-related CMS content keys that duplicate Settings page fields.
 * Run: node src/seed/removeDirectorContentKeys.js
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import Content from '../models/Content.model.js';

const KEYS_TO_REMOVE = [
  'about.director.message',
  'about.director.name',
  'about.director.designation',
  'home.director.quote',
  'home.cta.title',
  'home.cta.subtitle',
];

await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
console.log('✅ Connected to Atlas');

const result = await Content.deleteMany({ key: { $in: KEYS_TO_REMOVE } });
console.log(`🗑️  Deleted ${result.deletedCount} content block(s):`);
KEYS_TO_REMOVE.forEach(k => console.log(`   - ${k}`));

await mongoose.disconnect();
console.log('🔌 Done.');
