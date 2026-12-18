import { useEffect, useState } from 'react'
import { api, errorMessage } from '../api/client'
import type { Product } from '../api/types'
import ProductCard from '../components/ProductCard'
import { ArrowRightIcon, CardIcon, LockIcon, TruckIcon } from '../components/icons'

const perks = [
  { icon: TruckIcon, text: 'Free delivery across India' },
  { icon: CardIcon, text: 'UPI, cards and netbanking' },
  { icon: LockIcon, text: 'Secure checkout with Razorpay' },
]

const heroImages = ['images/diya.svg', 'images/mug.svg', 'images/plant.svg']

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.getProducts()
      .then(setProducts)
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [])

  return (
    <>
      <section className="hero">
        <div className="hero__copy">
          <p className="hero__badge">Festive edit · Free delivery</p>
          <h1>Everyday goods, made well and delivered free.</h1>
          <p className="hero__lead">Small-batch home and desk essentials, shipped anywhere in India.</p>
          <a href="#products" className="button button--accent button--large">
            Shop the collection
            <ArrowRightIcon width={18} height={18} />
          </a>
        </div>
        <div className="hero__art" aria-hidden="true">
          {heroImages.map((image, index) => (
            <img key={image} src={image} alt="" className={`hero__tile hero__tile--${index + 1}`} />
          ))}
        </div>
      </section>

      <ul className="perks">
        {perks.map(({ icon: Icon, text }) => (
          <li key={text}>
            <span className="perks__icon">
              <Icon />
            </span>
            {text}
          </li>
        ))}
      </ul>

      <div className="section-heading" id="products">
        <h2>All products</h2>
        {!isLoading && !error && <span className="muted">{products.length} items</span>}
      </div>

      {error && <p className="alert alert--error" role="alert">{error}</p>}

      <div className="product-grid">
        {isLoading
          ? Array.from({ length: 8 }, (_, index) => <div key={index} className="product-card product-card--skeleton" />)
          : products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
      </div>
    </>
  )
}
