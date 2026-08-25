import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'
import { defaultCopy, mergeCopy } from '../data/siteCopy.js'
import { buildDefaultSections } from '../data/pageSections.js'
import {
  contactDetails as staticContact,
  courses as staticCourses,
  enrollmentSteps as staticEnrollment,
  faqs as staticFaqs,
  nationalities as staticNationalities,
  navLinks as staticNavLinks,
  overviewCards as staticOverview,
  teachers as staticTeachers,
  testimonials as staticTestimonials,
  tutorHighlights as staticHighlights,
} from '../data/siteContent.js'

const fallback = {
  navLinks: staticNavLinks,
  overviewCards: staticOverview,
  courses: staticCourses,
  teachers: staticTeachers,
  testimonials: staticTestimonials,
  enrollmentSteps: staticEnrollment,
  tutorHighlights: staticHighlights,
  nationalities: staticNationalities,
  faqs: staticFaqs,
  contact: staticContact,
  copy: defaultCopy,
  sections: buildDefaultSections(),
}

// Maps a DB teacher row to the shape the landing TeacherCard expects.
const mapTeacher = (row) => ({
  name: row.name,
  role: row.role_title,
  color: row.color || 'sun',
  bio: row.bio,
})

const pick = (result, fallbackValue) => (result.data?.length ? result.data : fallbackValue)

// Reads landing content from Supabase, falling back to the bundled static
// content when Supabase is not configured, offline, or a table is empty.
export function useContent() {
  const [content, setContent] = useState(fallback)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return undefined
    }

    let active = true

    const load = async () => {
      try {
        const [
          navLinks,
          overview,
          courses,
          teachers,
          testimonials,
          enrollment,
          highlights,
          nationalities,
          faqs,
          contact,
          copy,
          sections,
        ] = await Promise.all([
          supabase.from('nav_links').select('*').order('sort', { ascending: true }),
          supabase.from('overview_cards').select('*').order('sort', { ascending: true }),
          supabase.from('courses').select('*').order('sort', { ascending: true }),
          supabase.from('teachers').select('*').eq('active', true).order('sort', { ascending: true }),
          supabase.from('testimonials').select('*').order('sort', { ascending: true }),
          supabase.from('enrollment_steps').select('*').order('sort', { ascending: true }),
          supabase.from('tutor_highlights').select('*').order('sort', { ascending: true }),
          supabase.from('nationalities').select('*').order('sort', { ascending: true }),
          supabase.from('faqs').select('*').order('sort', { ascending: true }),
          supabase.from('site_settings').select('value').eq('key', 'contact').maybeSingle(),
          supabase.from('site_settings').select('value').eq('key', 'copy').maybeSingle(),
          supabase.from('page_sections').select('*').order('position', { ascending: true }),
        ])

        if (!active) return

        setContent({
          navLinks: pick(navLinks, fallback.navLinks),
          overviewCards: pick(overview, fallback.overviewCards),
          courses: pick(courses, fallback.courses),
          teachers: teachers.data?.length ? teachers.data.map(mapTeacher) : fallback.teachers,
          testimonials: pick(testimonials, fallback.testimonials),
          enrollmentSteps: pick(enrollment, fallback.enrollmentSteps),
          tutorHighlights: highlights.data?.length
            ? highlights.data.map((row) => row.label)
            : fallback.tutorHighlights,
          nationalities: pick(nationalities, fallback.nationalities),
          faqs: pick(faqs, fallback.faqs),
          contact: contact.data?.value ? { ...fallback.contact, ...contact.data.value } : fallback.contact,
          copy: mergeCopy(copy.data?.value),
          sections: sections.data?.length ? sections.data : fallback.sections,
        })
      } catch (err) {
        console.warn('Falling back to static content:', err?.message || err)
        if (active) setContent(fallback)
      } finally {
        if (active) setLoading(false)
      }
    }

    load()

    return () => {
      active = false
    }
  }, [])

  return { ...content, loading }
}
