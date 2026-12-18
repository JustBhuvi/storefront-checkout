import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="empty-state">
      <p className="eyebrow">404</p>
      <h1>We couldn't find that page</h1>
      <Link to="/" className="button">
        Back to the shop
      </Link>
    </div>
  )
}
