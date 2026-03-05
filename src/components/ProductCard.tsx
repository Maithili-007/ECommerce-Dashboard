import type { Product } from '../types'
import { formatCurrency } from '../utils/format'

interface ProductCardProps {
  product: Product
  onAddToCart: (product: Product) => void
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
      <div className="mb-3 flex h-44 items-center justify-center rounded-lg bg-slate-50 p-3 dark:bg-slate-700/50">
        <img
          src={product.image}
          alt={product.title}
          className="h-full w-full object-contain"
          loading="lazy"
        />
      </div>
      <h3 className="line-clamp-2 min-h-12 text-sm font-semibold text-slate-900 dark:text-slate-100">
        {product.title}
      </h3>
      <p className="mt-2 text-lg font-bold text-sky-700 dark:text-sky-300">
        {formatCurrency(product.price)}
      </p>
      <button
        type="button"
        onClick={() => onAddToCart(product)}
        className="mt-4 rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
      >
        Add to Cart
      </button>
    </article>
  )
}
