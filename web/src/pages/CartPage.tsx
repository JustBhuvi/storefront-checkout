import { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { useCart } from '../cart/useCart'
import CheckoutSteps from '../components/CheckoutSteps'
import OrderSummary from '../components/OrderSummary'
import QuantityPicker from '../components/QuantityPicker'
import { ArrowLeftIcon, BagIcon, TrashIcon } from '../components/icons'
import { formatPrice } from '../utils/currency'

export default function CartPage() {
  const { cart, isLoading, setQuantity, removeItem } = useCart()
  const [busyProductId, setBusyProductId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function update(productId: number, change: () => Promise<void>) {
    setBusyProductId(productId)
    setError(null)
    try {
      await change()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusyProductId(null)
    }
  }

  if (isLoading) {
    return <p className="muted">Loading your cart…</p>
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state__icon">
          <BagIcon width={28} height={28} />
        </span>
        <h1>Your cart is empty</h1>
        <p className="muted">Add a few things you like and they'll show up here.</p>
        <Link to="/" className="button">
          Browse products
        </Link>
      </div>
    )
  }

  return (
    <>
      <CheckoutSteps current={0} />
      <div className="page-heading">
        <h1>Your cart</h1>
        <Link to="/" className="back-link">
          <ArrowLeftIcon width={16} height={16} />
          Continue shopping
        </Link>
      </div>
      {error && <p className="alert alert--error" role="alert">{error}</p>}
      <div className="two-column">
        <ul className="card cart-lines">
          {cart.items.map((item) => {
            const isBusy = busyProductId === item.productId
            return (
              <li key={item.productId} className="cart-line">
                <img src={item.imageUrl} alt="" className="cart-line__image" />
                <div className="cart-line__info">
                  <strong>{item.name}</strong>
                  <span className="muted">{formatPrice(item.unitPrice)} each</span>
                </div>
                <QuantityPicker
                  value={item.quantity}
                  disabled={isBusy}
                  onChange={(quantity) => update(item.productId, () => setQuantity(item.productId, quantity))}
                />
                <span className="cart-line__total">{formatPrice(item.lineTotal)}</span>
                <button
                  className="icon-button"
                  aria-label={`Remove ${item.name}`}
                  disabled={isBusy}
                  onClick={() => update(item.productId, () => removeItem(item.productId))}
                >
                  <TrashIcon width={18} height={18} />
                </button>
              </li>
            )
          })}
        </ul>
        <OrderSummary items={cart.items} total={cart.total}>
          <Link to="/checkout" className="button button--block">
            Proceed to checkout
          </Link>
        </OrderSummary>
      </div>
    </>
  )
}
