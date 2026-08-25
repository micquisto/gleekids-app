// Default landing-page copy. Stored in Supabase under site_settings.key = 'copy'
// and used here as the offline/fallback and as the seed source.
export const defaultCopy = {
  header: {
    cta: 'Free Trial',
  },
  hero: {
    eyebrow: 'Online ESL for bright young learners',
    title: 'Playful English classes that help kids speak with glee.',
    lead: 'Gleekids connects families with quality Philippine-based teachers for reading, phonics, grammar, test preparation, and confidence-building conversations.',
    primaryCta: 'Schedule a Free Trial',
    secondaryCta: 'Explore Courses',
    stats: [
      { value: '25 min', label: 'free trial' },
      { value: '5+', label: 'course tracks' },
      { value: '3', label: 'learner levels' },
    ],
  },
  overview: {
    eyebrow: 'Company Overview',
    title: 'A friendly ESL space built around confidence.',
    description:
      'We keep lessons structured, encouraging, and lively so young learners can enjoy English while building practical skills.',
  },
  courses: {
    eyebrow: 'Courses Offered',
    title: 'Choose the right path for every learner.',
    description:
      'Each course uses clear goals, playful practice, and tutor feedback to help students move forward.',
  },
  teachers: {
    eyebrow: 'Teachers',
    title: 'Meet cheerful tutors who guide every step.',
    description:
      'Teacher photos are represented with playful placeholders until final team images are ready.',
  },
  testimonials: {
    eyebrow: 'Student Testimonials',
    title: 'Families notice happier practice and clearer progress.',
    description:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae sem id justo cursus laoreet.',
  },
  enrollment: {
    eyebrow: 'Enrollment Process',
    title: 'Start learning in four simple steps.',
    description:
      'From trial class to actual lessons, the process is clear for parents, students, and partners.',
  },
  tutors: {
    eyebrow: 'Gleek Tutors',
    title: 'Flexible lessons for many learning styles.',
    description:
      'Our tutors adapt lessons for kids and adults while keeping students engaged across skill levels.',
  },
  partners: {
    eyebrow: 'Partnership Opportunities',
    title: 'Partner with quality teachers based in the Philippines.',
    body: 'We welcome schools, agencies, and learning communities looking for dependable ESL support. Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    cta: 'Become a Partner',
  },
  demographics: {
    eyebrow: 'Student Demographics',
    title: 'Welcoming learners across Asia.',
    description:
      'Gleekids lessons support students from different backgrounds with patient, clear communication.',
  },
  faqs: {
    eyebrow: 'FAQs',
    title: 'Quick answers for families.',
    description: 'Common questions before scheduling a free trial.',
  },
  contact: {
    eyebrow: 'Contact Us',
    title: 'Ready for a cheerful English class?',
    description:
      'Book a free trial, ask about class schedules, or start a partnership conversation with Gleekids.',
    wechatNote: 'WeChat QR Code placeholder',
  },
  footer: {
    tagline: 'Playful ESL learning for kids, teens, and partners.',
  },
}

// Shallow-per-section merge: DB values win, but missing fields fall back to
// the defaults above so the page never renders blank text.
export function mergeCopy(dbCopy) {
  if (!dbCopy) return defaultCopy
  const merged = {}
  for (const key of Object.keys(defaultCopy)) {
    merged[key] = { ...defaultCopy[key], ...(dbCopy[key] || {}) }
  }
  return merged
}
