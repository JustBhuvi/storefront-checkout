import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { ApiError, api, errorMessage } from '../api/client'
import type { CheckoutDetails } from '../api/types'
import { useCart } from '../cart/useCart'
import CheckoutSteps from '../components/CheckoutSteps'
import OrderSummary from '../components/OrderSummary'
import { LockIcon } from '../components/icons'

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
      <input
        name={name}
        value={form[name]}
        onChange={handleChange}
        required
        aria-invalid={fieldErrors[name] ? true : undefined}
        aria-describedby={fieldErrors[name] ? `${name}-error` : undefined}
        {...props}
      />
      {fieldErrors[name] && (
        <span id={`${name}-error`} className="field-error">
          {fieldErrors[name]}
        </span>
      )}
    </label>
  )

  return (
    <>
      <CheckoutSteps current={1} />
      <h1>Checkout</h1>
      {error && <p className="alert alert--error" role="alert">{error}</p>}
      <div className="two-column">
        <form className="card checkout-form" onSubmit={handleSubmit} noValidate>
          <fieldset>
            <legend>
              <span className="legend-number">1</span>
              Contact details
            </legend>
            {field('name', 'Full name', { autoComplete: 'name' })}
            <div className="field-row">
              {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
              {field('phone', 'Mobile number', { inputMode: 'numeric', autoComplete: 'tel-national', maxLength: '10' })}
            </div>
          </fieldset>
          <fieldset>
            <legend>
              <span className="legend-number">2</span>
              Delivery address
            </legend>
            {field('addressLine', 'Address', { autoComplete: 'street-address' })}
            <div className="field-row field-row--three">
              {field('city', 'City', { autoComplete: 'address-level2' })}
              {field('state', 'State', { autoComplete: 'address-level1' })}
              {field('postalCode', 'PIN code', { inputMode: 'numeric', autoComplete: 'postal-code', maxLength: '6' })}
            </div>
          </fieldset>
          <button className="button button--block button--large" disabled={isSubmitting}>
            <LockIcon width={18} height={18} />
            {isSubmitting ? 'Placing order…' : 'Place order and pay'}
          </button>
          <p className="secure-note">Payments are processed by Razorpay. We never see your card details.</p>
        </form>
        <OrderSummary items={cart.items} total={cart.total} />
      </div>
    </>
  )
}
