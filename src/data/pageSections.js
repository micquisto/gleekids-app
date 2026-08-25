import { defaultCopy } from './siteCopy.js'

// Shared field schema for the simple "section header" blocks.
const sectionHeaderFields = [
  { path: 'eyebrow', label: 'Eyebrow', type: 'text' },
  { path: 'title', label: 'Title', type: 'textarea' },
  { path: 'description', label: 'Description', type: 'textarea' },
]

// Block/section catalog: the building blocks available in the page builder.
// `collection` points at the CMS table whose items render inside the block.
export const SECTION_DEFS = {
  hero: {
    label: 'Hero',
    description: 'Top banner with headline, lead text, buttons, and stats.',
    collection: null,
    fields: [
      { path: 'eyebrow', label: 'Eyebrow', type: 'text' },
      { path: 'title', label: 'Title', type: 'textarea' },
      { path: 'lead', label: 'Lead paragraph', type: 'textarea' },
      { path: 'primaryCta', label: 'Primary button', type: 'text' },
      { path: 'secondaryCta', label: 'Secondary button', type: 'text' },
      { kind: 'stats', path: 'stats', label: 'Stats' },
    ],
  },
  overview: {
    label: 'Overview cards',
    description: 'Intro cards. Items managed in CMS → Overview.',
    collection: 'overview_cards',
    fields: sectionHeaderFields,
  },
  courses: {
    label: 'Courses',
    description: 'Course cards. Items managed in CMS → Courses.',
    collection: 'courses',
    fields: sectionHeaderFields,
  },
  teachers: {
    label: 'Teachers',
    description: 'Teacher cards. Items managed in CMS → Teachers.',
    collection: 'teachers',
    fields: sectionHeaderFields,
  },
  testimonials: {
    label: 'Testimonials',
    description: 'Testimonial quotes. Items managed in CMS → Testimonials.',
    collection: 'testimonials',
    fields: sectionHeaderFields,
  },
  enrollment: {
    label: 'Enrollment steps',
    description: 'Numbered steps. Items managed in CMS → Enrollment.',
    collection: 'enrollment_steps',
    fields: sectionHeaderFields,
  },
  tutors_partners: {
    label: 'Tutors & Partners',
    description: 'Two-column: Gleek tutors (with highlights) and a partnership card.',
    collection: 'tutor_highlights',
    fields: [
      { path: 'tutors.eyebrow', label: 'Tutors eyebrow', type: 'text' },
      { path: 'tutors.title', label: 'Tutors title', type: 'textarea' },
      { path: 'tutors.description', label: 'Tutors description', type: 'textarea' },
      { path: 'partners.eyebrow', label: 'Partners eyebrow', type: 'text' },
      { path: 'partners.title', label: 'Partners title', type: 'textarea' },
      { path: 'partners.body', label: 'Partners body', type: 'textarea' },
      { path: 'partners.cta', label: 'Partners button', type: 'text' },
    ],
  },
  demographics_faqs: {
    label: 'Demographics & FAQs',
    description: 'Two-column: student demographics and the FAQ list.',
    collection: 'nationalities',
    fields: [
      { path: 'demographics.eyebrow', label: 'Demographics eyebrow', type: 'text' },
      { path: 'demographics.title', label: 'Demographics title', type: 'textarea' },
      { path: 'demographics.description', label: 'Demographics description', type: 'textarea' },
      { path: 'faqs.eyebrow', label: 'FAQ eyebrow', type: 'text' },
      { path: 'faqs.title', label: 'FAQ title', type: 'textarea' },
      { path: 'faqs.description', label: 'FAQ description', type: 'textarea' },
    ],
  },
  contact: {
    label: 'Contact',
    description: 'Contact section. Details managed in CMS → Contact Info.',
    collection: null,
    fields: [
      { path: 'eyebrow', label: 'Eyebrow', type: 'text' },
      { path: 'title', label: 'Title', type: 'textarea' },
      { path: 'description', label: 'Description', type: 'textarea' },
      { path: 'wechatNote', label: 'WeChat note', type: 'text' },
    ],
  },
  richtext: {
    label: 'Rich text',
    description: 'A free-form heading + paragraph block.',
    collection: null,
    fields: [
      { path: 'eyebrow', label: 'Eyebrow', type: 'text' },
      { path: 'title', label: 'Heading', type: 'textarea' },
      { path: 'body', label: 'Body', type: 'textarea' },
      {
        path: 'align',
        label: 'Alignment',
        type: 'select',
        options: [
          { value: 'left', label: 'Left' },
          { value: 'center', label: 'Center' },
        ],
      },
    ],
  },
  cta_banner: {
    label: 'CTA banner',
    description: 'A call-to-action strip with a button.',
    collection: null,
    fields: [
      { path: 'title', label: 'Title', type: 'textarea' },
      { path: 'text', label: 'Text', type: 'textarea' },
      { path: 'buttonLabel', label: 'Button label', type: 'text' },
      { path: 'buttonHref', label: 'Button link', type: 'text' },
    ],
  },
}

// Default settings for a freshly-added block of the given type.
export function defaultSettingsFor(type) {
  switch (type) {
    case 'hero':
      return { ...defaultCopy.hero }
    case 'overview':
      return { ...defaultCopy.overview }
    case 'courses':
      return { ...defaultCopy.courses }
    case 'teachers':
      return { ...defaultCopy.teachers }
    case 'testimonials':
      return { ...defaultCopy.testimonials }
    case 'enrollment':
      return { ...defaultCopy.enrollment }
    case 'tutors_partners':
      return { tutors: { ...defaultCopy.tutors }, partners: { ...defaultCopy.partners } }
    case 'demographics_faqs':
      return { demographics: { ...defaultCopy.demographics }, faqs: { ...defaultCopy.faqs } }
    case 'contact':
      return { ...defaultCopy.contact }
    case 'richtext':
      return {
        eyebrow: '',
        title: 'Section heading',
        body: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
        align: 'center',
      }
    case 'cta_banner':
      return {
        title: 'Ready for a cheerful English class?',
        text: 'Book a free trial today and see the Gleekids difference.',
        buttonLabel: 'Get started',
        buttonHref: '#contact',
      }
    default:
      return {}
  }
}

// The default landing-page layout, used as fallback before the DB is seeded.
const DEFAULT_ORDER = [
  'hero',
  'overview',
  'courses',
  'teachers',
  'testimonials',
  'enrollment',
  'tutors_partners',
  'demographics_faqs',
  'contact',
]

export function buildDefaultSections() {
  return DEFAULT_ORDER.map((type, index) => ({
    id: `default-${type}`,
    type,
    title: SECTION_DEFS[type].label,
    settings: defaultSettingsFor(type),
    visible: true,
    position: index,
  }))
}

// Dot-path helpers for reading/writing nested settings values.
export function getPath(obj, path) {
  return path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj)
}

export function setPath(obj, path, value) {
  const keys = path.split('.')
  const next = { ...obj }
  let cursor = next
  for (let i = 0; i < keys.length - 1; i += 1) {
    cursor[keys[i]] = { ...(cursor[keys[i]] || {}) }
    cursor = cursor[keys[i]]
  }
  cursor[keys[keys.length - 1]] = value
  return next
}
