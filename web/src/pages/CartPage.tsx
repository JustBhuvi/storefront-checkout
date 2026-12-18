import { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { useCart } from '../cart/useCart'
import OrderSummary from '../components/OrderSummary'
import QuantityPicker from '../components/QuantityPicker'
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
        <h1>Your cart is empty</h1>
        <Link to="/" className="button">
          Browse products
        </Link>
      </div>
    )
  }

  return (
    <>
      <h1>Your cart</h1>
      {error && <p className="alert alert--error">{error}</p>}
      <div className="two-column">
        <ul className="cart-lines">
          {cart.items.map((item) => (
            <li key={item.productId} className="cart-line">
              <img src={item.imageUrl} alt="" className="cart-line__image" />
              <div className="cart-line__info">
                <strong>{item.name}</strong>
                <span className="muted">{formatPrice(item.unitPrice)} each</span>
                <button
                  className="link-button"
                  disabled={busyProductId === item.productId}
                  onClick={() => update(item.productId, () => removeItem(item.productId))}
                >
                  Remove
                </button>
              </div>
              <QuantityPicker
                value={item.quantity}
                disabled={busyProductId === item.productId}
                onChange={(quantity) => update(item.productId, () => setQuantity(item.productId, quantity))}
              />
              <span className="cart-line__total">{formatPrice(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div>
          <OrderSummary items={cart.items} total={cart.total} />
          <Link to="/checkout" className="button button--block">
            Checkout
          </Link>
        </div>
      </div>
    </>
  )
}
