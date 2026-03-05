import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useCart } from '../contexts/CartContext'
import { formatCurrency } from '../utils/format'

export function CartPage() {
  const navigate = useNavigate()
  const {
    items,
    totalAmount,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    itemCount,
    clearCart,
  } = useCart()

  const isEmpty = items.length === 0

  const handleCheckout = () => {
    if (isEmpty) {
      return
    }
    clearCart()
    toast.success('Order placed successfully')
    navigate('/products')
  }

  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Cart</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {itemCount} item(s) in cart
        </p>
      </div>

      {isEmpty ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Your cart is empty
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Add products from the products page to place an order.
          </p>
        </section>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const subtotal = item.product.price * item.quantity
            return (
              <article
                key={item.product.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-800"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.product.image}
                    alt={item.product.title}
                    className="h-16 w-16 rounded-lg bg-slate-50 object-contain p-2 dark:bg-slate-700/50"
                  />
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.product.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {formatCurrency(item.product.price)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-2 py-1 dark:border-slate-600">
                    <button
                      type="button"
                      onClick={() => decreaseQuantity(item.product.id)}
                      className="rounded p-1 text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => increaseQuantity(item.product.id)}
                      className="rounded p-1 text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Subtotal: {formatCurrency(subtotal)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(item.product.id)}
                    className="rounded-lg border border-rose-300 px-2 py-2 text-rose-700 transition hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-900/30"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Total: {formatCurrency(totalAmount)}
        </p>
        <button
          type="button"
          onClick={handleCheckout}
          disabled={isEmpty}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:hover:bg-slate-400 dark:disabled:bg-slate-700"
        >
          <ShoppingBag size={16} />
          Proceed to Checkout
        </button>
      </div>
    </section>
  )
}
