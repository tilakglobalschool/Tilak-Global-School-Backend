/**
 * contentSeed.js
 * Seeds all CMS content blocks into MongoDB with the current static website values.
 *
 * Rules:
 * - If a block already exists AND its value is non-empty → SKIP (preserve admin edits)
 * - If a block doesn't exist → CREATE with static default value
 * - If a block exists but value is empty/null → UPDATE with static default
 *
 * Run: node src/seed/contentSeed.js
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import Content from '../models/Content.model.js';

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('❌ MONGO_URI is not set in .env');
  process.exit(1);
}
if (MONGO_URI.includes('127.0.0.1') || MONGO_URI.includes('localhost')) {
  console.error('❌ Localhost MongoDB is disabled. Use Atlas MONGO_URI.');
  process.exit(1);
}

// ── All CMS blocks with their EXACT static default values ────────────────────
// Values here match what is currently hardcoded in data/home.js, data/about.js,
// data/academics.js so admin sees the live website content and can update it.
const BLOCKS = [

  // ══════════════════════════════════════════════════════════════════════════
  // HOME PAGE
  // ══════════════════════════════════════════════════════════════════════════

  // Hero Section
  {
    key:     'home.hero.title',
    page:    'home',
    section: 'hero',
    label:   'Hero Main Heading',
    type:    'text',
    value:   'A stress-free place where every child grows with character.',
  },
  {
    key:     'home.hero.subtitle',
    page:    'home',
    section: 'hero',
    label:   'Hero Sub-text',
    type:    'text',
    value:   'Tilak Global School is an English-medium, co-educational CBSE school offering classes from Nursery to XII — part of the trusted Tilak Group, Jaipur. We nurture curiosity, discipline, and lifelong learning.',
  },
  {
    key:     'home.hero.badge',
    page:    'home',
    section: 'hero',
    label:   'Hero Admission Badge',
    type:    'text',
    value:   'Admissions Open · Session 2027-28',
  },

  // Welcome Section
  {
    key:     'home.welcome.title',
    page:    'home',
    section: 'welcome',
    label:   'Welcome Section Heading',
    type:    'text',
    value:   'Where every child learns without pressure and grows with character',
  },
  {
    key:     'home.welcome.body',
    page:    'home',
    section: 'welcome',
    label:   'Welcome Section Body Text',
    type:    'richtext',
    value:   'Tilak Global School is an English-medium, co-educational school from Nursery to Class XII, another venture of the Tilak Group, which also runs Tilak Public School at Triveni Nagar, Jaipur. Following the NCERT/CBSE syllabus, the school takes a holistic and constructivist approach, offering equal educational and developmental opportunities in a stress-free environment.',
  },

  // ══════════════════════════════════════════════════════════════════════════
  // ABOUT PAGE
  // ══════════════════════════════════════════════════════════════════════════

  // ══════════════════════════════════════════════════════════════════════════
  // ABOUT PAGE
  // ══════════════════════════════════════════════════════════════════════════

  // Who We Are
  {
    key:     'about.intro.body',
    page:    'about',
    section: 'intro',
    label:   'Who We Are — Body Text',
    type:    'richtext',
    value:   'Tilak Global School is an English-medium, co-educational CBSE school offering classes from Nursery to XII at Bindayaka, Mukandpura Road, Jaipur. It is another venture of the Tilak Group, which also runs Tilak Public School at Triveni Nagar, Jaipur.\n\nFollowing the NCERT/CBSE syllabus, we take a holistic and constructivist approach to learning, giving every child equal educational and developmental opportunities in a stress-free, family-like environment.\n\nOur focus is on building strong character, confidence and lifelong learning habits so that every student is ready to meet a changing world.',
  },

  // Director's Full Message (separate from Chairman)
  {
    key:     'about.director.fullmessage',
    page:    'about',
    section: 'director',
    label:   "Director's Full Message",
    type:    'richtext',
    value:   "Dear Parents, Students, and Well-Wishers,\n\nIt gives me immense pleasure to welcome you to Tilak Global School, a place where young minds are nurtured, dreams are encouraged, and every child is inspired to discover their true potential.\n\nI firmly believe that education is not merely about acquiring knowledge or achieving academic excellence; it is about shaping character, instilling values, and preparing young individuals to face life's challenges with confidence, compassion, and integrity.\n\nAt Tilak Global School, our vision is to create a nurturing and progressive learning environment where tradition meets innovation, knowledge inspires creativity, and values build character.\n\nTogether with our dedicated educators and supportive parents, we aspire to build not just successful students, but thoughtful individuals and responsible citizens.\n\nLet us continue this beautiful journey of learning, growth, and excellence together.",
  },

  // Chairman's Full Message (Director's Message page)
  {
    key:     'about.chairman.fullMessage',
    page:    'about',
    section: 'chairman',
    label:   "Chairman's Full Message",
    type:    'richtext',
    value:   "Dear Parents, Students, and Well-Wishers,\n\nIt gives me immense pleasure to welcome you to Tilak Global School, a place where young minds are nurtured, dreams are encouraged, and every child is inspired to discover their true potential.\n\nI firmly believe that education is not merely about acquiring knowledge or achieving academic excellence; it is about shaping character, instilling values, and preparing young individuals to face life's challenges with confidence, compassion, and integrity.\n\nAt Tilak Global School, our vision is to create a nurturing and progressive learning environment where tradition meets innovation, knowledge inspires creativity, and values build character. We strive to provide holistic education that promotes intellectual curiosity, emotional well-being, leadership, and a strong sense of social responsibility.\n\nIn today's rapidly evolving world, we are committed to embracing modern teaching methodologies and innovative learning experiences while remaining deeply rooted in our cultural heritage and moral values.\n\nI strongly believe that every child possesses unique talents and limitless possibilities. Our responsibility is to recognize those abilities, encourage their growth, and empower each student to become a confident, responsible, and compassionate individual.\n\nTogether with our dedicated educators and supportive parents, we aspire to build not just successful students, but thoughtful individuals and responsible citizens who will contribute meaningfully to society and the nation.\n\nLet us continue this beautiful journey of learning, growth, and excellence together.",
  },

  // Vision, Mission, Values
  {
    key:     'about.vision.text',
    page:    'about',
    section: 'vision',
    label:   'Vision Statement',
    type:    'text',
    value:   'Education with positive input that builds strong human behaviour, creativity and innovation.',
  },
  {
    key:     'about.mission.text',
    page:    'about',
    section: 'mission',
    label:   'Mission Statement',
    type:    'text',
    value:   'To nurture every student with a holistic and constructivist approach, building academic excellence alongside strong character and values.',
  },
  {
    key:     'about.values.list',
    page:    'about',
    section: 'values',
    label:   'Core Values (one per line)',
    type:    'list',
    value:   ['Integrity', 'Respect', 'Curiosity', 'Discipline', 'Compassion'],
  },


  // ══════════════════════════════════════════════════════════════════════════
  // ACADEMICS PAGE
  // ══════════════════════════════════════════════════════════════════════════

  // Academic Stage Descriptions
  {
    key:     'academics.kg.description',
    page:    'academics',
    section: 'stages',
    label:   'Pre-Primary Stage Description',
    type:    'text',
    value:   'Meets the needs of young learners in a safe, family-like environment.',
  },
  {
    key:     'academics.primary.description',
    page:    'academics',
    section: 'stages',
    label:   'Primary School Stage Description',
    type:    'text',
    value:   'Qualified, diverse faculty who nurture curiosity and eagerness to learn.',
  },
  {
    key:     'academics.middle.description',
    page:    'academics',
    section: 'stages',
    label:   'Middle School Stage Description',
    type:    'text',
    value:   'Curriculum design, teaching strategies and assessments aligned by teachers.',
  },
  {
    key:     'academics.senior.description',
    page:    'academics',
    section: 'stages',
    label:   'Senior School Stage Description',
    type:    'text',
    value:   'Focus on IIT, NEET and CPT selection, with career guidance.',
  },

  // CBSE Curriculum
  {
    key:     'academics.curriculum.description',
    page:    'academics',
    section: 'curriculum',
    label:   'CBSE Curriculum Description',
    type:    'richtext',
    value:   'The school follows the NCERT/CBSE syllabus for all classes, providing a structured and nationally recognised academic framework from Nursery through Class XII.',
  },
  {
    key:     'academics.curriculum.highlights',
    page:    'academics',
    section: 'curriculum',
    label:   'Curriculum Highlights (one per line)',
    type:    'list',
    value:   [
      'English-medium instruction',
      'NCERT-based textbooks',
      'Continuous and periodic assessments (details to be confirmed)',
      'Co-curricular and activity programme',
    ],
  },

  // Teaching Methodology
  {
    key:     'academics.methodology.description',
    page:    'academics',
    section: 'methodology',
    label:   'Teaching Methodology Overview',
    type:    'text',
    value:   'A holistic and constructivist approach where students learn by doing, questioning and applying ideas.',
  },
  {
    key:     'academics.methodology.concept.description',
    page:    'academics',
    section: 'methodology',
    label:   'Concept-led Learning Description',
    type:    'text',
    value:   'We encourage students to understand fundamental concepts through interactive lessons, meaningful discussions and practical examples.',
  },
  {
    key:     'academics.methodology.activity.description',
    page:    'academics',
    section: 'methodology',
    label:   'Activity-based Learning Description',
    type:    'text',
    value:   'Hands-on activities, group projects and experiential learning help students develop curiosity, teamwork and problem-solving skills.',
  },
  {
    key:     'academics.methodology.career.description',
    page:    'academics',
    section: 'methodology',
    label:   'Career Guidance Description',
    type:    'text',
    value:   'Students receive academic guidance and support in exploring higher education opportunities, competitive examinations and future career pathways.',
  },

  // ══════════════════════════════════════════════════════════════════════════
  // ADMISSIONS PAGE
  // ══════════════════════════════════════════════════════════════════════════
  {
    key:     'admissions.process.step1',
    page:    'admissions',
    section: 'process',
    label:   'Admission Step 1',
    type:    'text',
    value:   'Enquire — Fill the online enquiry form or visit the school office.',
  },
  {
    key:     'admissions.process.step2',
    page:    'admissions',
    section: 'process',
    label:   'Admission Step 2',
    type:    'text',
    value:   'Apply — Complete the admission application with student and parent details.',
  },
  {
    key:     'admissions.process.step3',
    page:    'admissions',
    section: 'process',
    label:   'Admission Step 3',
    type:    'text',
    value:   'Interaction — Attend a brief interaction/assessment session if required.',
  },
  {
    key:     'admissions.process.step4',
    page:    'admissions',
    section: 'process',
    label:   'Admission Step 4',
    type:    'text',
    value:   'Confirm — Submit original documents and pay the admission fee to confirm your seat.',
  },
  {
    key:     'admissions.eligibility.note',
    page:    'admissions',
    section: 'eligibility',
    label:   'Eligibility Note',
    type:    'text',
    value:   'Minimum age requirements as per CBSE norms. Please contact the school office for details.',
  },
  {
    key:     'admissions.docs.list',
    page:    'admissions',
    section: 'documents',
    label:   'Required Documents (one per line)',
    type:    'list',
    value:   [
      'Birth Certificate',
      'Previous school Transfer Certificate (TC)',
      'Aadhaar card (student and parent)',
      '4 passport-size photographs',
      'Parent ID proof',
      'Address proof',
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // CONTACT PAGE
  // ══════════════════════════════════════════════════════════════════════════
  {
    key:     'contact.intro.text',
    page:    'contact',
    section: 'intro',
    label:   'Contact Page Intro',
    type:    'text',
    value:   'Have a question about admissions or our school? We would love to hear from you.',
  },

  // ══════════════════════════════════════════════════════════════════════════
  // DOWNLOADS PAGE
  // ══════════════════════════════════════════════════════════════════════════
  {
    key:     'downloads.intro.text',
    page:    'downloads',
    section: 'intro',
    label:   'Downloads Page Intro',
    type:    'text',
    value:   'Download CBSE mandatory disclosures, school policies, academic documents and admission forms below.',
  },
];

async function main() {
  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS:          45000,
    });

    console.log('✅ Connected to MongoDB Atlas!');
    console.log(`📦 Processing ${BLOCKS.length} content blocks...\n`);

    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const block of BLOCKS) {
      const existing = await Content.findOne({ key: block.key });

      if (!existing) {
        // Create new block
        await Content.create({
          ...block,
          status:      'published',
          hasDraft:    false,
          draftValue:  null,
          publishedAt: new Date(),
        });
        console.log(`✅ Created: ${block.key}`);
        created++;
      } else if (
        existing.value === null ||
        existing.value === '' ||
        (Array.isArray(existing.value) && existing.value.length === 0)
      ) {
        // Update only if value is empty — preserve any real admin edits
        await Content.findOneAndUpdate(
          { key: block.key },
          { $set: { value: block.value, status: 'published', publishedAt: new Date() } }
        );
        console.log(`♻️  Updated (was empty): ${block.key}`);
        updated++;
      } else {
        // Already has content — skip
        skipped++;
      }
    }

    console.log(`\n${'═'.repeat(50)}`);
    console.log(`✅ Created:  ${created}`);
    console.log(`♻️  Updated:  ${updated}`);
    console.log(`⏭️  Skipped:  ${skipped} (already have content)`);
    console.log(`📊 Total:    ${BLOCKS.length}`);
    console.log('🎉 Content seed complete — all blocks are in Atlas.');

  } catch (err) {
    console.error('❌ Content seed failed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from Atlas.');
  }
}

main();
