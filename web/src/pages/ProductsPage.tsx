import { useEffect, useState } from 'react'
import { api, errorMessage } from '../api/client'
import type { Product } from '../api/types'
import ProductCard from '../components/ProductCard'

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

  if (isLoading) {
    return <p className="muted">Loading products…</p>
  }

  if (error) {
    return <p className="alert alert--error">{error}</p>
  }

  return (
    <>
      <section className="hero">
        <h1>Everyday goods, delivered free</h1>
        <p className="muted">Pay securely with UPI, cards or netbanking.</p>
      </section>
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </>
  )
}
