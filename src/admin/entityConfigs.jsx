// Shared table/field configs used by the CMS and the Teachers module.

export const truncate = (text, len = 70) =>
  text && text.length > len ? `${text.slice(0, len)}...` : text || ''

export const coursesConfig = {
  table: 'courses',
  title: 'course',
  columns: [
    { key: 'icon', label: 'Icon' },
    { key: 'title', label: 'Title' },
    { key: 'description', label: 'Description', render: (r) => truncate(r.description) },
    { key: 'sort', label: 'Order' },
  ],
  fields: [
    { name: 'title', label: 'Title', required: true },
    { name: 'icon', label: 'Icon label', placeholder: 'e.g. READ', hint: 'Short text shown in the icon tile.' },
    { name: 'description', label: 'Description', type: 'textarea', full: true },
    { name: 'sort', label: 'Display order', type: 'number', defaultValue: 0 },
  ],
}

export const teachersConfig = {
  table: 'teachers',
  title: 'teacher',
  columns: [
    { key: 'name', label: 'Name' },
    { key: 'role_title', label: 'Role' },
    { key: 'color', label: 'Color' },
    {
      key: 'active',
      label: 'Active',
      render: (r) => (
        <span className={`admin-badge ${r.active ? 'active' : 'inactive'}`}>
          {r.active ? 'Active' : 'Hidden'}
        </span>
      ),
    },
    { key: 'sort', label: 'Order' },
  ],
  fields: [
    { name: 'name', label: 'Name', required: true },
    { name: 'role_title', label: 'Role / title', placeholder: 'e.g. Phonics Coach' },
    { name: 'bio', label: 'Short bio', type: 'textarea', full: true },
    {
      name: 'color',
      label: 'Card color',
      type: 'select',
      defaultValue: 'sun',
      options: [
        { value: 'sun', label: 'Sun (yellow)' },
        { value: 'sky', label: 'Sky (blue)' },
        { value: 'mint', label: 'Mint (green)' },
      ],
    },
    { name: 'active', label: 'Show on website', type: 'checkbox', defaultValue: true },
    { name: 'sort', label: 'Display order', type: 'number', defaultValue: 0 },
  ],
}

export const testimonialsConfig = {
  table: 'testimonials',
  title: 'testimonial',
  columns: [
    { key: 'quote', label: 'Quote', render: (r) => truncate(r.quote, 90) },
    { key: 'student', label: 'Student' },
    { key: 'sort', label: 'Order' },
  ],
  fields: [
    { name: 'quote', label: 'Quote', type: 'textarea', required: true, full: true },
    { name: 'student', label: 'Student name / location', placeholder: 'e.g. Minh, Vietnam' },
    { name: 'sort', label: 'Display order', type: 'number', defaultValue: 0 },
  ],
}

export const overviewConfig = {
  table: 'overview_cards',
  title: 'overview card',
  columns: [
    { key: 'icon', label: 'Icon' },
    { key: 'title', label: 'Title' },
    { key: 'description', label: 'Description', render: (r) => truncate(r.description) },
    { key: 'sort', label: 'Order' },
  ],
  fields: [
    { name: 'title', label: 'Title', required: true },
    { name: 'icon', label: 'Icon label', placeholder: 'e.g. ABC' },
    { name: 'description', label: 'Description', type: 'textarea', full: true },
    { name: 'sort', label: 'Display order', type: 'number', defaultValue: 0 },
  ],
}

export const nationalitiesConfig = {
  table: 'nationalities',
  title: 'demographic',
  columns: [
    { key: 'icon', label: 'Icon' },
    { key: 'title', label: 'Title' },
    { key: 'description', label: 'Description', render: (r) => truncate(r.description) },
    { key: 'sort', label: 'Order' },
  ],
  fields: [
    { name: 'title', label: 'Title', required: true },
    { name: 'icon', label: 'Icon label', placeholder: 'e.g. VN' },
    { name: 'description', label: 'Description', type: 'textarea', full: true },
    { name: 'sort', label: 'Display order', type: 'number', defaultValue: 0 },
  ],
}

export const enrollmentConfig = {
  table: 'enrollment_steps',
  title: 'enrollment step',
  columns: [
    { key: 'step', label: 'Step' },
    { key: 'title', label: 'Title' },
    { key: 'description', label: 'Description', render: (r) => truncate(r.description) },
    { key: 'sort', label: 'Order' },
  ],
  fields: [
    { name: 'step', label: 'Step number', placeholder: 'e.g. 01' },
    { name: 'title', label: 'Title', required: true },
    { name: 'description', label: 'Description', type: 'textarea', full: true },
    { name: 'sort', label: 'Display order', type: 'number', defaultValue: 0 },
  ],
}

export const highlightsConfig = {
  table: 'tutor_highlights',
  title: 'tutor highlight',
  columns: [
    { key: 'label', label: 'Highlight' },
    { key: 'sort', label: 'Order' },
  ],
  fields: [
    { name: 'label', label: 'Highlight', required: true, full: true },
    { name: 'sort', label: 'Display order', type: 'number', defaultValue: 0 },
  ],
}

export const navLinksConfig = {
  table: 'nav_links',
  title: 'nav link',
  columns: [
    { key: 'label', label: 'Label' },
    { key: 'href', label: 'Link' },
    { key: 'sort', label: 'Order' },
  ],
  fields: [
    { name: 'label', label: 'Label', required: true },
    { name: 'href', label: 'Link target', required: true, placeholder: 'e.g. #courses' },
    { name: 'sort', label: 'Display order', type: 'number', defaultValue: 0 },
  ],
}

export const faqsConfig = {
  table: 'faqs',
  title: 'FAQ',
  columns: [
    { key: 'question', label: 'Question' },
    { key: 'answer', label: 'Answer', render: (r) => truncate(r.answer, 90) },
    { key: 'sort', label: 'Order' },
  ],
  fields: [
    { name: 'question', label: 'Question', required: true, full: true },
    { name: 'answer', label: 'Answer', type: 'textarea', full: true },
    { name: 'sort', label: 'Display order', type: 'number', defaultValue: 0 },
  ],
}
