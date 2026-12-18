import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="empty-state">
      <h1>Page not found</h1>
      <Link to="/" className="button">
        Back to the shop
      </Link>
    </div>
  )
}
