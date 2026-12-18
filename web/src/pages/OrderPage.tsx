import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import type { Order } from '../api/types'
import OrderSummary from '../components/OrderSummary'
import TestPaymentDialog from '../components/TestPaymentDialog'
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
    return <p className="alert alert--error">{loadError}</p>
  }

  if (!order) {
    return <p className="muted">Loading your order…</p>
  }

  const isPaid = order.status === 'Paid'

  return (
    <>
      <section className={`order-banner ${isPaid ? 'order-banner--paid' : ''}`}>
        {isPaid ? (
          <>
            <h1>Thanks, {order.customerName.split(' ')[0]}! Your order is confirmed.</h1>
            <p>Payment received. We'll deliver to the address below.</p>
          </>
        ) : (
          <>
            <h1>Payment pending</h1>
            <p>Your order is saved. Complete the payment to confirm it.</p>
            <button className="button" onClick={() => pay(order.id)} disabled={isPaying}>
              {isPaying ? 'Opening payment…' : `Pay ${formatPrice(order.total)}`}
            </button>
          </>
        )}
        {paymentError && <p className="alert alert--error">{paymentError}</p>}
      </section>

      <div className="two-column">
        <dl className="order-details">
          <dt>Order number</dt>
          <dd>{order.id.slice(0, 8).toUpperCase()}</dd>
          <dt>Placed on</dt>
          <dd>{new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</dd>
          <dt>Deliver to</dt>
          <dd>
            {order.customerName}
            <br />
            {order.shippingAddress}
          </dd>
        </dl>
        <OrderSummary items={order.items} total={order.total} />
      </div>

      {isPaid && (
        <Link to="/" className="button button--ghost">
          Continue shopping
        </Link>
      )}

      {testSession && <TestPaymentDialog session={testSession} onResult={finishTestPayment} />}
    </>
  )
}
