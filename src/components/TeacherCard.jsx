export default function TeacherCard({ teacher }) {
  return (
    <article className="teacher-card">
      <div className={`teacher-avatar ${teacher.color}`} aria-hidden="true">
        <span>{teacher.name.split(' ')[1]?.charAt(0) || 'T'}</span>
      </div>
      <div>
        <p className="teacher-role">{teacher.role}</p>
        <h3>{teacher.name}</h3>
        <p>{teacher.bio}</p>
      </div>
    </article>
  )
}
