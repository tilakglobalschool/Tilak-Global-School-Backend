/**
 * uploadHeroImages.js — uploads admission, gallery, and news-events hero images to Cloudinary
 * Run: node src/seed/uploadHeroImages.js
 */
import 'dotenv/config';
import path from 'path';
import cloudinary from '../config/cloudinary.js';

const BASE = 'F:\\School_Project\\Tilak-Global-School-Frontend\\frontend\\public';

const images = [
  {
    file:     path.join(BASE, 'admission', 'admission_bg.webp'),
    publicId: 'tilak-global-school/hero/admission-bg',
    label:    'Admissions Hero',
  },
  {
    file:     path.join(BASE, 'gallery', 'gallery_hero.webp'),
    publicId: 'tilak-global-school/hero/gallery-hero',
    label:    'Gallery Hero',
  },
  {
    file:     path.join(BASE, 'news_and_events', 'news_and_event_bg.webp'),
    publicId: 'tilak-global-school/hero/news-events-bg',
    label:    'News & Events Hero',
  },
];

for (const img of images) {
  console.log(`⬆️  [${img.label}]`);
  const result = await cloudinary.uploader.upload(img.file, {
    public_id: img.publicId, overwrite: true,
    quality: 'auto:best', fetch_format: 'auto',
  });
  console.log(`   ✅ ${result.secure_url}\n`);
}

console.log('Done.');
