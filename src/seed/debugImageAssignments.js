/**
 * debugImageAssignments.js — debug script
 * Run: node src/seed/debugImageAssignments.js
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import ImageAssignment from '../models/ImageAssignment.model.js';
import GalleryImage from '../models/GalleryImage.model.js';

await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
console.log('✅ Connected to MongoDB\n');

// 1. Total counts
const iaCount = await ImageAssignment.countDocuments();
const giCount = await GalleryImage.countDocuments();
console.log(`ImageAssignment records: ${iaCount}`);
console.log(`GalleryImage records:    ${giCount}\n`);

// 2. All assignments with their media
const all = await ImageAssignment.find({})
  .populate('mediaId', 'imageUrl status altText caption')
  .lean();

console.log('=== ALL IMAGE ASSIGNMENTS ===');
for (const a of all) {
  const img = a.mediaId;
  console.log(`${a.sectionKey}.${a.slotKey}`);
  console.log(`  mediaId:    ${a.mediaId?._id || 'NULL (reference broken)'}`);
  console.log(`  imageUrl:   ${img?.imageUrl?.substring(0, 80) || 'NOT POPULATED'}`);
  console.log(`  status:     ${img?.status || 'N/A'}`);
  console.log(`  position:   ${a.objectPosition}`);
  console.log('');
}

// 3. Check for broken references (mediaId exists in assignment but not in GalleryImage)
console.log('=== CHECKING FOR BROKEN REFERENCES ===');
let broken = 0;
for (const a of all) {
  if (!a.mediaId) {
    console.log(`❌ Broken ref: ${a.sectionKey}.${a.slotKey} → mediaId ${a._id} not found in GalleryImage`);
    broken++;
  }
}
if (broken === 0) console.log('✅ No broken references found');

// 4. Simulate what the public API would return
console.log('\n=== SIMULATED /api/section-images RESPONSE ===');
const result = {};
for (const a of all) {
  if (!a.mediaId) continue;
  if (a.mediaId.status !== 'published') {
    console.log(`⚠️  Skipped (status=${a.mediaId.status}): ${a.sectionKey}.${a.slotKey}`);
    continue;
  }
  if (!result[a.sectionKey]) result[a.sectionKey] = {};
  result[a.sectionKey][a.slotKey] = {
    imageUrl: a.mediaId.imageUrl,
    alt: a.mediaId.altText || a.mediaId.caption || '',
    objectPosition: a.objectPosition || 'center',
  };
}
console.log(JSON.stringify(result, null, 2));

await mongoose.disconnect();
console.log('\n✅ Debug complete.');
