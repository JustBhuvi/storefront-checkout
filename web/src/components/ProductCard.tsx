import { useState } from 'react'
import { errorMessage } from '../api/client'
import type { Product } from '../api/types'
import { useCart } from '../cart/useCart'
import { formatPrice } from '../utils/currency'

export default function ProductCard({ product }: { product: Product }) {
  const { cart, setQuantity } = useCart()
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const inCart = cart?.items.find((item) => item.productId === product.id)?.quantity ?? 0

  async function addToCart() {
    setIsAdding(true)
    setError(null)
    try {
      await setQuantity(product.id, inCart + 1)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <article className="product-card">
      <img className="product-card__image" src={product.imageUrl} alt="" />
      <div className="product-card__body">
        <h2 className="product-card__name">{product.name}</h2>
        <p className="product-card__description">{product.description}</p>
        <div className="product-card__footer">
          <span className="price">{formatPrice(product.price)}</span>
          {product.inStock ? (
            <button className="button" onClick={addToCart} disabled={isAdding}>
              {inCart > 0 ? `Add another (${inCart})` : 'Add to cart'}
            </button>
          ) : (
            <span className="badge">Out of stock</span>
          )}
        </div>
        {error && <p className="field-error">{error}</p>}
      </div>
    </article>
  )
}
