import { useState } from 'react'
import { api, errorMessage } from '../api/client'
import type { Order, PaymentConfirmation, PaymentSession } from '../api/types'
import { openRazorpayCheckout } from './razorpay'

const TEST_APPROVED_SIGNATURE = 'test_signature_approved'

export function usePayment(onPaid: (order: Order) => void) {
  const [isPaying, setIsPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [testSession, setTestSession] = useState<PaymentSession | null>(null)

  async function confirm(orderId: string, confirmation: PaymentConfirmation) {
    const paidOrder = await api.confirmPayment(orderId, confirmation)
    onPaid(paidOrder)
  }

  async function pay(orderId: string) {
    setError(null)
    setIsPaying(true)

    try {
      const session = await api.startPayment(orderId)

      if (session.gateway === 'test') {
        setTestSession(session)
        return
      }

      const confirmation = await openRazorpayCheckout(session)
      if (confirmation) {
        await confirm(orderId, confirmation)
      }
      setIsPaying(false)
    } catch (err) {
      setError(errorMessage(err))
      setIsPaying(false)
    }
  }

  async function finishTestPayment(approved: boolean) {
    const session = testSession
    setTestSession(null)

    if (!session || !approved) {
      setIsPaying(false)
      return
    }

    try {
      await confirm(session.orderId, {
        gatewayOrderId: session.gatewayOrderId,
        paymentId: `test_pay_${Date.now()}`,
        signature: TEST_APPROVED_SIGNATURE,
      })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setIsPaying(false)
    }
  }

  return { pay, isPaying, error, testSession, finishTestPayment }
}
