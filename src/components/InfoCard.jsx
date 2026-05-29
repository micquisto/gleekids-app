export default function InfoCard({ icon, title, description, badge, className = '' }) {
  return (
    <article className={`info-card ${className}`}>
      {badge && <span className="card-badge">{badge}</span>}
      {icon && <span className="icon-tile">{icon}</span>}
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  )
}
