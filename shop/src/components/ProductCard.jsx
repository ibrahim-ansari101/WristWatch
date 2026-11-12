import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, GitCompareArrows, MessageCircle, Plus } from 'lucide-react'
import { money, buildInquiryMessage, waLink } from '../lib/whatsapp'
import { useApp } from '../context/App'

export function isNewArrival(product) {
  if (!product?.created_at) return false
  const age = Date.now() - new Date(product.created_at).getTime()
  return Number.isFinite(age) && age >= 0 && age <= 30 * 24 * 60 * 60 * 1000
}

export default function ProductCard({ product }) {
  const { add, compareIds, toggleCompare, toast } = useApp()
  const selected = compareIds.includes(product.id)

  function inquire() {
    const link = waLink(buildInquiryMessage(product, `${window.location.origin}/product/${product.id}`))
    if (!link) return toast('The shop owner needs to add a WhatsApp number in the site settings.', 'err')
    window.open(link, '_blank', 'noopener,noreferrer')
  }

  return <article className="product-card group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white">
    <div className="relative overflow-hidden bg-[#eee9e1]">
      <Link to={`/product/${product.id}`} className="product-image-wrap block aspect-[4/5]" aria-label={`View ${product.name}`}>
        {product.images?.[0] ? <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.045]"
          onError={(event) => { event.currentTarget.style.opacity = '0'; event.currentTarget.parentElement?.classList.add('image-missing') }}
        /> : <div className="grid h-full place-items-center text-sm text-muted">Image coming soon</div>}
      </Link>
      <div className="absolute left-3 top-3 flex flex-wrap gap-2">
        {product.is_featured && <span className="product-badge product-badge-dark">Featured</span>}
        {isNewArrival(product) && <span className="product-badge">New arrival</span>}
        {!product.in_stock && <span className="product-badge product-badge-out">Out of stock</span>}
      </div>
      <button
        type="button"
        onClick={() => toggleCompare(product)}
        className={`compare-chip absolute right-3 top-3 ${selected ? 'compare-chip-active' : ''}`}
        aria-pressed={selected}
        aria-label={`${selected ? 'Remove' : 'Add'} ${product.name} ${selected ? 'from' : 'to'} comparison`}
        title={selected ? 'Remove from compare' : 'Add to compare'}
      >{selected ? <Check size={15}/> : <GitCompareArrows size={15}/>}</button>
    </div>
    <div className="flex flex-1 flex-col p-4 sm:p-5">
      <p className="eyebrow mb-2">{product.category || 'Timepiece'}</p>
      <Link to={`/product/${product.id}`} className="product-title-clamp font-display text-xl leading-tight text-ink transition hover:text-brand">{product.name}</Link>
      <Link to={`/product/${product.id}`} className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[.13em] text-brand">View details <ArrowUpRight size={12}/></Link>
      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <span className="font-semibold tracking-tight text-ink">{money(product.price)}</span>
        <span className={`text-[11px] font-semibold uppercase tracking-[.12em] ${product.in_stock ? 'text-emerald-700' : 'text-red-700'}`}>
          {product.in_stock ? 'In stock' : 'Sold out'}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
        <button type="button" disabled={!product.in_stock} onClick={() => add(product)} className="btn-primary !gap-1.5 !px-2 !py-2.5 text-[10px] sm:!px-3 sm:text-sm">
          <Plus size={14}/> <span className="sm:hidden">Add</span><span className="hidden sm:inline">Add to cart</span>
        </button>
        <button type="button" onClick={inquire} className="btn-whatsapp !w-[43px] !gap-1.5 !px-0 !py-2.5 text-xs sm:!w-auto sm:!px-3" aria-label={`Ask about ${product.name}`} title="Ask on WhatsApp">
          <MessageCircle size={15}/> <span className="hidden sm:inline">WhatsApp</span>
        </button>
      </div>
    </div>
  </article>
}
