import type { ReactNode } from 'react'
import { formatPrice } from '../utils/currency'

interface SummaryLine {
  productId: number
  name: string
  quantity: number
  lineTotal: number
  imageUrl?: string
}

interface OrderSummaryProps {
  items: SummaryLine[]
  total: number
  children?: ReactNode
}

export default function OrderSummary({ items, total, children }: OrderSummaryProps) {
  return (
    <aside className="card summary">
      <h2>Order summary</h2>
      <ul className="summary__lines">
        {items.map((item) => (
          <li key={item.productId}>
            {item.imageUrl && <img src={item.imageUrl} alt="" className="summary__thumb" />}
            <span className="summary__name">
              {item.name}
              <span className="muted"> × {item.quantity}</span>
            </span>
            <span>{formatPrice(item.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <div className="summary__row">
        <span className="muted">Subtotal</span>
        <span>{formatPrice(total)}</span>
      </div>
      <div className="summary__row">
        <span className="muted">Delivery</span>
        <span className="text-success">Free</span>
      </div>
      <div className="summary__row summary__total">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>
      {children}
    </aside>
  )
}
