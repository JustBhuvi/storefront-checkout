import { useEffect } from 'react'
import type { PaymentSession } from '../api/types'
import { formatPrice } from '../utils/currency'
import { CardIcon } from './icons'

interface TestPaymentDialogProps {
  session: PaymentSession
  onResult: (approved: boolean) => void
}

export default function TestPaymentDialog({ session, onResult }: TestPaymentDialogProps) {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onResult(false)
      }
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [onResult])

  return (
    <div className="dialog-backdrop">
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="test-payment-title">
        <div className="dialog__header">
          <span className="dialog__icon">
            <CardIcon />
          </span>
          <div>
            <p className="dialog__tag">Test mode</p>
            <h2 id="test-payment-title">Pay {formatPrice(session.amount / 100)}</h2>
          </div>
        </div>
        <p className="muted">
          No Razorpay keys are configured, so this stands in for the real checkout. No money moves.
        </p>
        <dl className="dialog__details">
          <dt>Paying as</dt>
          <dd>{session.customerName}</dd>
          <dt>Reference</dt>
          <dd>{session.gatewayOrderId}</dd>
        </dl>
        <div className="dialog__actions">
          <button className="button button--ghost" onClick={() => onResult(false)}>
            Cancel
          </button>
          <button className="button" onClick={() => onResult(true)} autoFocus>
            Approve payment
          </button>
        </div>
      </div>
    </div>
  )
}
