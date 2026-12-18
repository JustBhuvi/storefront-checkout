import { Link, Outlet } from 'react-router-dom'
import { useCart } from '../cart/useCart'

export default function Layout() {
  const { cart } = useCart()
  const itemCount = cart?.itemCount ?? 0

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand">
            Storefront
          </Link>
          <Link to="/cart" className="cart-link">
            Cart
            {itemCount > 0 && <span className="cart-link__count">{itemCount}</span>}
          </Link>
        </div>
      </header>
      <main className="container page">
        <Outlet />
      </main>
    </>
  )
}
