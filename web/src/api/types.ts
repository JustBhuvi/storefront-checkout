export interface Product {
  id: number
  name: string
  description: string
  price: number
  imageUrl: string
  inStock: boolean
}

export interface CartItem {
  productId: number
  name: string
  imageUrl: string
  unitPrice: number
  quantity: number
  lineTotal: number
}

export interface Cart {
  id: string
  items: CartItem[]
  itemCount: number
  total: number
}

export type OrderStatus = 'AwaitingPayment' | 'Paid'

export interface OrderItem {
  productId: number
  name: string
  unitPrice: number
  quantity: number
  lineTotal: number
}

export interface Order {
  id: string
  status: OrderStatus
  customerName: string
  email: string
  shippingAddress: string
  items: OrderItem[]
  total: number
  currency: string
  createdAt: string
  paidAt: string | null
}

export interface CheckoutDetails {
  name: string
  email: string
  phone: string
  addressLine: string
  city: string
  state: string
  postalCode: string
}

export interface PaymentSession {
  gateway: 'razorpay' | 'test'
  key: string | null
  gatewayOrderId: string
  amount: number
  currency: string
  orderId: string
  customerName: string
  email: string
  phone: string
}

export interface PaymentConfirmation {
  gatewayOrderId: string
  paymentId: string
  signature: string
}
