import CardGrid from './CardGrid.jsx'
import CTAButton from './CTAButton.jsx'
import HeroIllustration from './HeroIllustration.jsx'
import SectionHeader from './SectionHeader.jsx'
import TeacherCard from './TeacherCard.jsx'

// Renders a single page-builder block by type, using its saved settings and the
// relevant content collection from useContent().
export default function SectionRenderer({ section, content }) {
  const s = section.settings || {}

  switch (section.type) {
    case 'hero':
      return (
        <section className="hero section-shell" id="top">
          <div className="hero-copy">
            {s.eyebrow && <p className="eyebrow">{s.eyebrow}</p>}
            <h1>{s.title}</h1>
            {s.lead && <p className="hero-lead">{s.lead}</p>}
            <div className="hero-actions">
              {s.primaryCta && <CTAButton href="#contact">{s.primaryCta}</CTAButton>}
              {s.secondaryCta && (
                <CTAButton href="#courses" variant="secondary">
                  {s.secondaryCta}
                </CTAButton>
              )}
            </div>
            <div className="hero-stats" aria-label="Gleekids highlights">
              {(s.stats || []).map((stat, index) => (
                <span key={`${stat.label}-${index}`}>
                  <strong>{stat.value}</strong>
                  {stat.label}
                </span>
              ))}
            </div>
          </div>
          <HeroIllustration />
        </section>
      )

    case 'overview':
      return (
        <section className="section-shell" id="overview">
          <SectionHeader eyebrow={s.eyebrow} title={s.title} description={s.description} />
          <CardGrid items={content.overviewCards} className="three-columns" />
        </section>
      )

    case 'courses':
      return (
        <section className="section-shell tinted" id="courses">
          <SectionHeader eyebrow={s.eyebrow} title={s.title} description={s.description} align="center" />
          <CardGrid items={content.courses} className="course-grid" />
        </section>
      )

    case 'teachers':
      return (
        <section className="section-shell" id="teachers">
          <SectionHeader eyebrow={s.eyebrow} title={s.title} description={s.description} />
          <div className="teacher-grid">
            {content.teachers.map((teacher, index) => (
              <TeacherCard key={teacher.id || `${teacher.name}-${index}`} teacher={teacher} />
            ))}
          </div>
        </section>
      )

    case 'testimonials':
      return (
        <section className="section-shell split-section">
          <div>
            <SectionHeader eyebrow={s.eyebrow} title={s.title} description={s.description} />
          </div>
          <div className="testimonial-stack">
            {content.testimonials.map((testimonial, index) => (
              <article className="testimonial-card" key={testimonial.id || `${testimonial.student}-${index}`}>
                <p>"{testimonial.quote}"</p>
                <strong>{testimonial.student}</strong>
              </article>
            ))}
          </div>
        </section>
      )

    case 'enrollment':
      return (
        <section className="section-shell tinted" id="enrollment">
          <SectionHeader eyebrow={s.eyebrow} title={s.title} description={s.description} align="center" />
          <div className="step-grid">
            {content.enrollmentSteps.map((step, index) => (
              <article className="step-card" key={step.id || `${step.step}-${index}`}>
                <span>{step.step}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </section>
      )

    case 'tutors_partners': {
      const tutors = s.tutors || {}
      const partners = s.partners || {}
      return (
        <section className="section-shell duo-section" id="partners">
          <article className="feature-card">
            <SectionHeader eyebrow={tutors.eyebrow} title={tutors.title} description={tutors.description} />
            <ul className="check-list">
              {content.tutorHighlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </article>
          <article className="feature-card partner-card">
            {partners.eyebrow && <p className="eyebrow">{partners.eyebrow}</p>}
            <h2>{partners.title}</h2>
            <p>{partners.body}</p>
            {partners.cta && (
              <CTAButton href="#contact" variant="secondary">
                {partners.cta}
              </CTAButton>
            )}
          </article>
        </section>
      )
    }

    case 'demographics_faqs': {
      const demographics = s.demographics || {}
      const faqCopy = s.faqs || {}
      return (
        <section className="section-shell">
          <div className="content-band">
            <SectionHeader
              eyebrow={demographics.eyebrow}
              title={demographics.title}
              description={demographics.description}
            />
            <CardGrid items={content.nationalities} className="nationality-grid" cardClassName="mini-card" />
          </div>
          <div className="faq-panel">
            <SectionHeader eyebrow={faqCopy.eyebrow} title={faqCopy.title} description={faqCopy.description} />
            <div className="faq-list">
              {content.faqs.map((faq, index) => (
                <details key={faq.id || `${faq.question}-${index}`}>
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )
    }

    case 'contact': {
      const contact = content.contact || {}
      return (
        <section className="section-shell contact-section" id="contact">
          <div>
            {s.eyebrow && <p className="eyebrow">{s.eyebrow}</p>}
            <h2>{s.title}</h2>
            <p>{s.description}</p>
          </div>
          <div className="contact-card">
            <a href={`tel:${contact.phone}`}>{contact.phone}</a>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
            <p>{contact.address}</p>
            <div className="qr-card" aria-label={contact.wechat}>
              <span />
              <span />
              <span />
              <span />
            </div>
            <small>{s.wechatNote}</small>
          </div>
        </section>
      )
    }

    case 'richtext':
      return (
        <section className="section-shell">
          <div className={`richtext-block ${s.align === 'center' ? 'is-center' : ''}`}>
            {s.eyebrow && <p className="eyebrow">{s.eyebrow}</p>}
            {s.title && <h2>{s.title}</h2>}
            {s.body && <p>{s.body}</p>}
          </div>
        </section>
      )

    case 'cta_banner':
      return (
        <section className="section-shell">
          <div className="cta-banner">
            <div>
              <h2>{s.title}</h2>
              {s.text && <p>{s.text}</p>}
            </div>
            {s.buttonLabel && <CTAButton href={s.buttonHref || '#contact'}>{s.buttonLabel}</CTAButton>}
          </div>
        </section>
      )

    default:
      return null
  }
}
