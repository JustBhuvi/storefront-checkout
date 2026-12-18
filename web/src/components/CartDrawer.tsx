import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../cart/useCart'
import { formatPrice } from '../utils/currency'
import QuantityPicker from './QuantityPicker'
import { BagIcon, CloseIcon } from './icons'

export default function CartDrawer() {
  const { cart, isDrawerOpen, closeDrawer, setQuantity } = useCart()
  const closeButton = useRef<HTMLButtonElement>(null)
  const items = cart?.items ?? []

  useEffect(() => {
    if (!isDrawerOpen) {
      return
    }

    closeButton.current?.focus()
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDrawer()
      }
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [isDrawerOpen, closeDrawer])

  return (
    <div className={`drawer ${isDrawerOpen ? 'drawer--open' : ''}`} aria-hidden={!isDrawerOpen} inert={!isDrawerOpen}>
      <div className="drawer__backdrop" onClick={closeDrawer} />
      <aside className="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header className="drawer__header">
          <h2 id="drawer-title">
            Your cart
            {cart && cart.itemCount > 0 && <span className="drawer__count">{cart.itemCount}</span>}
          </h2>
          <button ref={closeButton} className="icon-button" aria-label="Close cart" onClick={closeDrawer}>
            <CloseIcon />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="drawer__empty">
            <span className="empty-state__icon">
              <BagIcon width={28} height={28} />
            </span>
            <p className="muted">Your cart is empty.</p>
          </div>
        ) : (
          <>
            <ul className="drawer__lines">
              {items.map((item) => (
                <li key={item.productId}>
                  <img src={item.imageUrl} alt="" />
                  <div>
                    <strong>{item.name}</strong>
                    <span className="muted">{formatPrice(item.unitPrice)}</span>
                    <QuantityPicker
                      value={item.quantity}
                      min={0}
                      onChange={(quantity) => void setQuantity(item.productId, quantity)}
                    />
                  </div>
                  <span className="drawer__line-total">{formatPrice(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <footer className="drawer__footer">
              <div className="summary__row summary__total">
                <span>Total</span>
                <span>{formatPrice(cart!.total)}</span>
              </div>
              <p className="muted drawer__note">Free delivery on every order.</p>
              <Link to="/checkout" className="button button--accent button--block button--large" onClick={closeDrawer}>
                Checkout
              </Link>
              <Link to="/cart" className="button button--ghost button--block" onClick={closeDrawer}>
                View full cart
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
