import { useEffect, useState } from 'react'
import CardGrid from './components/CardGrid.jsx'
import CTAButton from './components/CTAButton.jsx'
import HeroIllustration from './components/HeroIllustration.jsx'
import Loader from './components/Loader.jsx'
import Logo from './components/Logo.jsx'
import SectionHeader from './components/SectionHeader.jsx'
import TeacherCard from './components/TeacherCard.jsx'
import {
  contactDetails,
  courses,
  enrollmentSteps,
  faqs,
  nationalities,
  navLinks,
  overviewCards,
  teachers,
  testimonials,
  tutorHighlights,
} from './data/siteContent.js'

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header className={`site-header ${isMenuOpen ? 'menu-open' : ''}`}>
      <Logo />
      <button
        className="menu-toggle"
        type="button"
        aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-controls="primary-navigation"
        aria-expanded={isMenuOpen}
        onClick={() => setIsMenuOpen((current) => !current)}
      >
        <span />
        <span />
        <span />
      </button>
      <nav id="primary-navigation" aria-label="Primary navigation">
        {navLinks.map((link) => (
          <a key={link.href} href={link.href} onClick={closeMenu}>
            {link.label}
          </a>
        ))}
        <CTAButton href="#contact" variant="compact">
          Free Trial
        </CTAButton>
      </nav>
      <CTAButton href="#contact" variant="compact">
        Free Trial
      </CTAButton>
      <button
        className="menu-backdrop"
        type="button"
        aria-label="Close navigation menu"
        onClick={closeMenu}
      />
    </header>
  )
}

function Hero() {
  return (
    <section className="hero section-shell" id="top">
      <div className="hero-copy">
        <p className="eyebrow">Online ESL for bright young learners</p>
        <h1>Playful English classes that help kids speak with glee.</h1>
        <p className="hero-lead">
          Gleekids connects families with quality Philippine-based teachers for
          reading, phonics, grammar, test preparation, and confidence-building
          conversations.
        </p>
        <div className="hero-actions">
          <CTAButton href="#contact">Schedule a Free Trial</CTAButton>
          <CTAButton href="#courses" variant="secondary">
            Explore Courses
          </CTAButton>
        </div>
        <div className="hero-stats" aria-label="Gleekids highlights">
          <span>
            <strong>25 min</strong>
            free trial
          </span>
          <span>
            <strong>5+</strong>
            course tracks
          </span>
          <span>
            <strong>3</strong>
            learner levels
          </span>
        </div>
      </div>
      <HeroIllustration />
    </section>
  )
}

function Overview() {
  return (
    <section className="section-shell" id="overview">
      <SectionHeader
        eyebrow="Company Overview"
        title="A friendly ESL space built around confidence."
        description="We keep lessons structured, encouraging, and lively so young learners can enjoy English while building practical skills."
      />
      <CardGrid items={overviewCards} className="three-columns" />
    </section>
  )
}

function Courses() {
  return (
    <section className="section-shell tinted" id="courses">
      <SectionHeader
        eyebrow="Courses Offered"
        title="Choose the right path for every learner."
        description="Each course uses clear goals, playful practice, and tutor feedback to help students move forward."
        align="center"
      />
      <CardGrid items={courses} className="course-grid" />
    </section>
  )
}

function Teachers() {
  return (
    <section className="section-shell" id="teachers">
      <SectionHeader
        eyebrow="Teachers"
        title="Meet cheerful tutors who guide every step."
        description="Teacher photos are represented with playful placeholders until final team images are ready."
      />
      <div className="teacher-grid">
        {teachers.map((teacher) => (
          <TeacherCard key={teacher.name} teacher={teacher} />
        ))}
      </div>
    </section>
  )
}

function Testimonials() {
  return (
    <section className="section-shell split-section">
      <div>
        <SectionHeader
          eyebrow="Student Testimonials"
          title="Families notice happier practice and clearer progress."
          description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae sem id justo cursus laoreet."
        />
      </div>
      <div className="testimonial-stack">
        {testimonials.map((testimonial) => (
          <article className="testimonial-card" key={testimonial.student}>
            <p>"{testimonial.quote}"</p>
            <strong>{testimonial.student}</strong>
          </article>
        ))}
      </div>
    </section>
  )
}

function Enrollment() {
  return (
    <section className="section-shell tinted" id="enrollment">
      <SectionHeader
        eyebrow="Enrollment Process"
        title="Start learning in four simple steps."
        description="From trial class to actual lessons, the process is clear for parents, students, and partners."
        align="center"
      />
      <div className="step-grid">
        {enrollmentSteps.map((step) => (
          <article className="step-card" key={step.step}>
            <span>{step.step}</span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function TutorsAndPartners() {
  return (
    <section className="section-shell duo-section" id="partners">
      <article className="feature-card">
        <SectionHeader
          eyebrow="Gleek Tutors"
          title="Flexible lessons for many learning styles."
          description="Our tutors adapt lessons for kids and adults while keeping students engaged across skill levels."
        />
        <ul className="check-list">
          {tutorHighlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      </article>
      <article className="feature-card partner-card">
        <p className="eyebrow">Partnership Opportunities</p>
        <h2>Partner with quality teachers based in the Philippines.</h2>
        <p>
          We welcome schools, agencies, and learning communities looking for
          dependable ESL support. Lorem ipsum dolor sit amet, consectetur
          adipiscing elit.
        </p>
        <CTAButton href="#contact" variant="secondary">
          Become a Partner
        </CTAButton>
      </article>
    </section>
  )
}

function DemographicsAndFaqs() {
  return (
    <section className="section-shell">
      <div className="content-band">
        <SectionHeader
          eyebrow="Student Demographics"
          title="Welcoming learners across Asia."
          description="Gleekids lessons support students from different backgrounds with patient, clear communication."
        />
        <CardGrid items={nationalities} className="nationality-grid" cardClassName="mini-card" />
      </div>
      <div className="faq-panel">
        <SectionHeader
          eyebrow="FAQs"
          title="Quick answers for families."
          description="Common questions before scheduling a free trial."
        />
        <div className="faq-list">
          {faqs.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section className="section-shell contact-section" id="contact">
      <div>
        <p className="eyebrow">Contact Us</p>
        <h2>Ready for a cheerful English class?</h2>
        <p>
          Book a free trial, ask about class schedules, or start a partnership
          conversation with Gleekids.
        </p>
      </div>
      <div className="contact-card">
        <a href={`tel:${contactDetails.phone}`}>{contactDetails.phone}</a>
        <a href={`mailto:${contactDetails.email}`}>{contactDetails.email}</a>
        <p>{contactDetails.address}</p>
        <div className="qr-card" aria-label={contactDetails.wechat}>
          <span />
          <span />
          <span />
          <span />
        </div>
        <small>WeChat QR Code placeholder</small>
      </div>
    </section>
  )
}

function App() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 1500)
    return () => window.clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <Loader />
  }

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Overview />
        <Courses />
        <Teachers />
        <Testimonials />
        <Enrollment />
        <TutorsAndPartners />
        <DemographicsAndFaqs />
        <Contact />
      </main>
      <footer>
        <Logo />
        <p>Playful ESL learning for kids, teens, and partners.</p>
      </footer>
    </>
  )
}

export default App
