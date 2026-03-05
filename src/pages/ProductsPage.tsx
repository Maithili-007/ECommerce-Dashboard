import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react'
import { Filter, LoaderCircle, Search } from 'lucide-react'
import { toast } from 'sonner'
import { ProductCard } from '../components/ProductCard'
import { useCart } from '../contexts/CartContext'
import type { Product } from '../types'

const PAGE_SIZE = 8
const CATEGORIES = [
  { label: 'All', value: 'all' },
  { label: 'Electronics', value: 'electronics' },
  { label: 'Jewelry', value: 'jewelery' },
  { label: "Men's Clothing", value: "men's clothing" },
  { label: "Women's Clothing", value: "women's clothing" },
] as const

export function ProductsPage() {
  const { addToCart } = useCart()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] =
    useState<(typeof CATEGORIES)[number]['value']>('all')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  const loadMoreTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadProducts() {
      try {
        setLoading(true)
        setError('')
        const response = await fetch('https://fakestoreapi.com/products', {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('Failed to fetch products')
        }

        const payload = (await response.json()) as Product[]
        setProducts(payload)
      } catch (loadError) {
        if (controller.signal.aborted) {
          return
        }
        setError('Unable to fetch products. Please try again.')
        toast.error('Failed to load products')
        console.error(loadError)
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadProducts()
    return () => controller.abort()
  }, [])

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()
    return products.filter((item) => {
      const matchesCategory =
        activeCategory === 'all' || item.category.toLowerCase() === activeCategory
      const matchesSearch = item.title.toLowerCase().includes(normalizedSearch)
      return matchesCategory && matchesSearch
    })
  }, [products, searchTerm, activeCategory])

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
    setIsLoadingMore(false)
  }, [searchTerm, activeCategory])

  const hasMore = visibleCount < filteredProducts.length

  const handleLoadMore = useCallback(() => {
    if (loading || error || isLoadingMore || !hasMore) {
      return
    }

    if (loadMoreTimeoutRef.current) {
      window.clearTimeout(loadMoreTimeoutRef.current)
    }

    setIsLoadingMore(true)
    loadMoreTimeoutRef.current = window.setTimeout(() => {
      setVisibleCount((currentValue) =>
        Math.min(currentValue + PAGE_SIZE, filteredProducts.length),
      )
      setIsLoadingMore(false)
      loadMoreTimeoutRef.current = null
    }, 220)
  }, [loading, error, isLoadingMore, hasMore, filteredProducts.length])

  useEffect(() => {
    return () => {
      if (loadMoreTimeoutRef.current) {
        window.clearTimeout(loadMoreTimeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const target = loadMoreRef.current
    if (!target || loading || error || !hasMore) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries
        if (!entry.isIntersecting) {
          return
        }
        handleLoadMore()
      },
      { rootMargin: '120px' },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [loading, error, hasMore, handleLoadMore])

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount],
  )

  const handleSearch = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value)
  }, [])

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <header className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Products
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Browse our complete catalog
          </p>
        </header>

        <div className="mt-4 relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={searchTerm}
            onChange={handleSearch}
            placeholder="Search by product name"
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/40 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="mt-4 space-y-3">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <Filter size={16} />
            Category filters
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <button
                key={category.value}
                type="button"
                onClick={() => setActiveCategory(category.value)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  activeCategory === category.value
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-sky-500 hover:text-sky-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-400 dark:hover:text-sky-300'
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          Loading products...
        </div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-900/20 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {!loading && !error && filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          No products match the selected filters.
        </div>
      ) : null}

      {!loading && !error && visibleProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={addToCart}
            />
          ))}
        </div>
      ) : null}

      {!loading && !error && hasMore ? (
        <div
          ref={loadMoreRef}
          className="flex items-center justify-center py-5 text-sm text-slate-500 dark:text-slate-300"
        >
          {isLoadingMore ? (
            <span className="inline-flex items-center gap-2">
              <LoaderCircle size={16} className="animate-spin" />
              Loading more products...
            </span>
          ) : (
            'Scroll to load more'
          )}
        </div>
      ) : null}
    </section>
  )
}
