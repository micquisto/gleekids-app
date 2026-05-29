import InfoCard from './InfoCard.jsx'

export default function CardGrid({ items, className = '', cardClassName = '' }) {
  return (
    <div className={`card-grid ${className}`}>
      {items.map((item) => (
        <InfoCard
          key={item.title}
          icon={item.icon}
          title={item.title}
          description={item.description}
          badge={item.badge}
          className={cardClassName}
        />
      ))}
    </div>
  )
}
