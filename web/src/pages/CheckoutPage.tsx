import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { ApiError, api, errorMessage } from '../api/client'
import type { CheckoutDetails } from '../api/types'
import { useCart } from '../cart/useCart'
import OrderSummary from '../components/OrderSummary'

const emptyForm: CheckoutDetails = {
  name: '',
  email: '',
  phone: '',
  addressLine: '',
  city: '',
  state: '',
  postalCode: '',
}

type FieldErrors = Partial<Record<keyof CheckoutDetails, string>>

const toFieldErrors = (errors: Record<string, string[]>): FieldErrors =>
  Object.fromEntries(
    Object.entries(errors).map(([field, messages]) => [
      field.charAt(0).toLowerCase() + field.slice(1),
      messages[0],
    ]),
  )

export default function CheckoutPage() {
  const { cart, isLoading, clear } = useCart()
  const [form, setForm] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null)

  if (placedOrderId) {
    return <Navigate to={`/orders/${placedOrderId}`} state={{ payNow: true }} replace />
  }

  if (isLoading) {
    return <p className="muted">Loading…</p>
  }

  if (!cart || cart.items.length === 0) {
    return <Navigate to="/cart" replace />
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setIsSubmitting(true)
    setError(null)
    setFieldErrors({})

    try {
      const order = await api.placeOrder(cart!.id, form)
      setPlacedOrderId(order.id)
      clear()
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length > 0) {
        setFieldErrors(toFieldErrors(err.fieldErrors))
      } else {
        setError(errorMessage(err))
      }
      setIsSubmitting(false)
    }
  }

  const field = (name: keyof CheckoutDetails, label: string, props: Record<string, string> = {}) => (
    <label className="field">
      <span>{label}</span>
      <input name={name} value={form[name]} onChange={handleChange} required {...props} />
      {fieldErrors[name] && <span className="field-error">{fieldErrors[name]}</span>}
    </label>
  )

  return (
    <>
      <h1>Checkout</h1>
      {error && <p className="alert alert--error">{error}</p>}
      <div className="two-column">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <fieldset>
            <legend>Contact</legend>
            {field('name', 'Full name', { autoComplete: 'name' })}
            <div className="field-row">
              {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
              {field('phone', 'Mobile number', { inputMode: 'numeric', autoComplete: 'tel-national', maxLength: '10' })}
            </div>
          </fieldset>
          <fieldset>
            <legend>Delivery address</legend>
            {field('addressLine', 'Address', { autoComplete: 'street-address' })}
            <div className="field-row field-row--three">
              {field('city', 'City', { autoComplete: 'address-level2' })}
              {field('state', 'State', { autoComplete: 'address-level1' })}
              {field('postalCode', 'PIN code', { inputMode: 'numeric', autoComplete: 'postal-code', maxLength: '6' })}
            </div>
          </fieldset>
          <button className="button button--block" disabled={isSubmitting}>
            {isSubmitting ? 'Placing order…' : 'Place order and pay'}
          </button>
        </form>
        <OrderSummary items={cart.items} total={cart.total} />
      </div>
    </>
  )
}
