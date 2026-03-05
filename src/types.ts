export interface User {
  id: string
  name: string
  email: string
  password: string
}

export interface Session {
  userId: string
  expiresAt: number
}

export interface Product {
  id: number
  title: string
  price: number
  description: string
  category: string
  image: string
}

export interface CartItem {
  product: Product
  quantity: number
}
