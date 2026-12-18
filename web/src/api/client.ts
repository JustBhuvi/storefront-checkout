import type {
  Cart,
  CheckoutDetails,
  Order,
  PaymentConfirmation,
  PaymentSession,
  Product,
} from './types'

interface ProblemDetails {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, problem: ProblemDetails) {
    super(problem.detail ?? problem.title ?? 'Something went wrong. Please try again.')
    this.status = status
    this.fieldErrors = problem.errors ?? {}
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })

  if (!response.ok) {
    const problem: ProblemDetails = await response.json().catch(() => ({}))
    throw new ApiError(response.status, problem)
  }

  return response.json() as Promise<T>
}

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) })

export const api = {
  getProducts: () => request<Product[]>('/products'),

  createCart: () => post<Cart>('/carts'),
  getCart: (cartId: string) => request<Cart>(`/carts/${cartId}`),
  setCartItem: (cartId: string, productId: number, quantity: number) =>
    request<Cart>(`/carts/${cartId}/items/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    }),
  removeCartItem: (cartId: string, productId: number) =>
    request<Cart>(`/carts/${cartId}/items/${productId}`, { method: 'DELETE' }),

  placeOrder: (cartId: string, details: CheckoutDetails) =>
    post<Order>('/orders', { cartId, ...details }),
  getOrder: (orderId: string) => request<Order>(`/orders/${orderId}`),

  startPayment: (orderId: string) => post<PaymentSession>(`/orders/${orderId}/payment`),
  confirmPayment: (orderId: string, confirmation: PaymentConfirmation) =>
    post<Order>(`/orders/${orderId}/payment/confirm`, confirmation),
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}
