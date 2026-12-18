import { formatPrice } from '../utils/currency'

interface SummaryLine {
  productId: number
  name: string
  quantity: number
  lineTotal: number
}

export default function OrderSummary({ items, total }: { items: SummaryLine[]; total: number }) {
  return (
    <aside className="summary">
      <h2>Order summary</h2>
      <ul className="summary__lines">
        {items.map((item) => (
          <li key={item.productId}>
            <span>
              {item.name} × {item.quantity}
            </span>
            <span>{formatPrice(item.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <div className="summary__row">
        <span>Delivery</span>
        <span>Free</span>
      </div>
      <div className="summary__row summary__total">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>
    </aside>
  )
}
