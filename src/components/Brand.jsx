import { Link } from 'react-router-dom'

export default function Brand({ className = '' }) {
  return (
    <Link className={'brand ' + className} to="/" aria-label="Parva Academy home">
      <img className="brand-mark" src="/logo-mark.png" alt="" width="68" height="44" />
      <span className="brand-wordmark"><strong>Parva</strong><span>Academy</span></span>
    </Link>
  )
}
