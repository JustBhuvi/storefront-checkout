import type { PaymentConfirmation, PaymentSession } from '../api/types'

const CHECKOUT_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js'

interface RazorpaySuccess {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

interface RazorpayInstance {
  open: () => void
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance
  }
}

let scriptPromise: Promise<void> | null = null

function loadCheckoutScript() {
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = CHECKOUT_SCRIPT
    script.onload = () => resolve()
    script.onerror = () => {
      scriptPromise = null
      reject(new Error('Could not load Razorpay. Check your connection and try again.'))
    }
    document.body.appendChild(script)
  })

  return scriptPromise
}

/** Resolves with the payment details, or null if the customer closes the popup. */
export async function openRazorpayCheckout(session: PaymentSession): Promise<PaymentConfirmation | null> {
  await loadCheckoutScript()

  return new Promise((resolve) => {
    const checkout = new window.Razorpay!({
      key: session.key,
      order_id: session.gatewayOrderId,
      amount: session.amount,
      currency: session.currency,
      name: 'Storefront',
      description: 'Order payment',
      prefill: {
        name: session.customerName,
        email: session.email,
        contact: session.phone,
      },
      theme: { color: '#1f6f5c' },
      handler: (response: RazorpaySuccess) =>
        resolve({
          gatewayOrderId: response.razorpay_order_id,
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
        }),
      modal: { ondismiss: () => resolve(null) },
    })

    checkout.open()
  })
}
