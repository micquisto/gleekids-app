export default function CTAButton({ href = '#contact', children, variant = 'primary' }) {
  return (
    <a className={`cta-button ${variant}`} href={href}>
      {children}
    </a>
  )
}
