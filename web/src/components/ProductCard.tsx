import { useState } from 'react'
import { errorMessage } from '../api/client'
import type { Product } from '../api/types'
import { useCart } from '../cart/useCart'
import { formatPrice } from '../utils/currency'
import QuantityPicker from './QuantityPicker'
import { BagIcon } from './icons'

interface ProductCardProps {
  product: Product
  index: number
}

export default function ProductCard({ product, index }: ProductCardProps) {
  const { cart, setQuantity, openDrawer } = useCart()
  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const quantityInCart = cart?.items.find((item) => item.productId === product.id)?.quantity ?? 0

  async function changeQuantity(quantity: number) {
    setIsUpdating(true)
    setError(null)
    try {
      await setQuantity(product.id, quantity)
      if (quantityInCart === 0) {
        openDrawer()
      }
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <article
      className={`product-card ${product.inStock ? '' : 'product-card--sold-out'}`}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="product-card__media">
        <img src={product.imageUrl} alt="" loading="lazy" />
        {!product.inStock && <span className="product-card__flag">Sold out</span>}
      </div>
      <div className="product-card__body">
        <h2 className="product-card__name">{product.name}</h2>
        <p className="product-card__description">{product.description}</p>
        <div className="product-card__footer">
          <span className="price">{formatPrice(product.price)}</span>
          {product.inStock &&
            (quantityInCart > 0 ? (
              <QuantityPicker
                value={quantityInCart}
                min={0}
                disabled={isUpdating}
                onChange={changeQuantity}
              />
            ) : (
              <button className="button button--small" onClick={() => changeQuantity(1)} disabled={isUpdating}>
                <BagIcon width={16} height={16} />
                Add
              </button>
            ))}
        </div>
        {error && <p className="field-error">{error}</p>}
      </div>
    </article>
  )
}
