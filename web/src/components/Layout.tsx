import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useCart } from '../cart/useCart'
import CartDrawer from './CartDrawer'
import { BagIcon } from './icons'

const currentYear = new Date().getFullYear()

export default function Layout() {
  const { cart, openDrawer } = useCart()
  const { pathname } = useLocation()
  const itemCount = cart?.itemCount ?? 0

  return (
    <div className="app">
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand">
            <span className="brand__mark">
              <BagIcon width={18} height={18} />
            </span>
            Storefront
          </Link>
          <nav className="site-nav">
            <NavLink to="/" end>
              Shop
            </NavLink>
            <button className="cart-button" aria-label={`Open cart, ${itemCount} items`} onClick={openDrawer}>
              <BagIcon />
              {itemCount > 0 && (
                <span key={itemCount} className="cart-button__count">
                  {itemCount}
                </span>
              )}
            </button>
          </nav>
        </div>
      </header>

      <main key={pathname} className="container page">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <span>© {currentYear} Storefront</span>
          <span>Demo store. Payments run in test mode.</span>
        </div>
      </footer>

      <CartDrawer />
    </div>
  )
}
