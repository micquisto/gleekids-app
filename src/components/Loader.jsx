import Logo from './Logo.jsx'

export default function Loader() {
  return (
    <div className="loader-screen" role="status" aria-live="polite">
      <Logo />
      <div className="loader-stage" aria-hidden="true">
        <span className="letter-block">A</span>
        <span className="letter-block">B</span>
        <span className="letter-block">C</span>
      </div>
      <p>Warming up happy English lessons...</p>
    </div>
  )
}
