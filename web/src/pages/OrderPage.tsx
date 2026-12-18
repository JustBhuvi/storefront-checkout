import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import type { Order } from '../api/types'
import OrderSummary from '../components/OrderSummary'
import TestPaymentDialog from '../components/TestPaymentDialog'
import { ClockIcon } from '../components/icons'
import { usePayment } from '../payments/usePayment'
import { formatPrice } from '../utils/currency'

export default function OrderPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const location = useLocation()
  const [order, setOrder] = useState<Order | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const { pay, isPaying, error: paymentError, testSession, finishTestPayment } = usePayment(setOrder)
  const autoPayStarted = useRef(false)

  const shouldPayNow = (location.state as { payNow?: boolean } | null)?.payNow === true

  useEffect(() => {
    if (!orderId) {
      return
    }

    api.getOrder(orderId)
      .then(setOrder)
      .catch((err) => setLoadError(errorMessage(err)))
  }, [orderId])

  useEffect(() => {
    if (order?.status === 'AwaitingPayment' && shouldPayNow && !autoPayStarted.current) {
      autoPayStarted.current = true
      void pay(order.id)
    }
  }, [order, shouldPayNow, pay])

  if (loadError) {
    return <p className="alert alert--error" role="alert">{loadError}</p>
  }

  if (!order) {
    return <p className="muted">Loading your order…</p>
  }

  const isPaid = order.status === 'Paid'

  return (
    <>
      <section className={`card order-banner ${isPaid ? 'order-banner--paid' : ''}`}>
        {isPaid ? (
          <span className="success-mark" aria-hidden="true">
            {Array.from({ length: 12 }, (_, index) => (
              <span key={index} className="success-mark__dot" style={{ '--angle': `${index * 30}deg` } as CSSProperties} />
            ))}
            <svg viewBox="0 0 52 52">
              <circle cx="26" cy="26" r="24" />
              <path d="M15 27l7 7 15-15" />
            </svg>
          </span>
        ) : (
          <span className="order-banner__icon">
            <ClockIcon width={28} height={28} />
          </span>
        )}
        {isPaid ? (
          <>
            <h1>Thanks, {order.customerName.split(' ')[0]}! Your order is confirmed.</h1>
            <p className="muted">Payment received. We'll deliver to the address below.</p>
          </>
        ) : (
          <>
            <h1>Payment pending</h1>
            <p className="muted">Your order is saved. Complete the payment to confirm it.</p>
            <button className="button" onClick={() => pay(order.id)} disabled={isPaying}>
              {isPaying ? 'Opening payment…' : `Pay ${formatPrice(order.total)}`}
            </button>
          </>
        )}
        <span className="order-number">Order #{order.id.slice(0, 8).toUpperCase()}</span>
        {paymentError && <p className="alert alert--error" role="alert">{paymentError}</p>}
      </section>

      <div className="two-column">
        <section className="card order-details">
          <h2>Delivery details</h2>
          <dl>
            <dt>Placed on</dt>
            <dd>{new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</dd>
            <dt>Status</dt>
            <dd>
              <span className={`status ${isPaid ? 'status--paid' : 'status--pending'}`}>{isPaid ? 'Paid' : 'Awaiting payment'}</span>
            </dd>
            <dt>Deliver to</dt>
            <dd>
              {order.customerName}
              <br />
              {order.shippingAddress}
            </dd>
            <dt>Email</dt>
            <dd>{order.email}</dd>
          </dl>
          {isPaid && (
            <Link to="/" className="button button--ghost">
              Continue shopping
            </Link>
          )}
        </section>
        <OrderSummary items={order.items} total={order.total} />
      </div>

      {testSession && <TestPaymentDialog session={testSession} onResult={finishTestPayment} />}
    </>
  )
}
