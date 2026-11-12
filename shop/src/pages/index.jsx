import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Clock3,
  GitCompareArrows, Minus, Plus, Search, ShieldCheck, ShoppingBag,
  Sparkles, Trash2, MessageCircle, Watch, X,
} from 'lucide-react'
import Seo from '../components/Seo'
import ProductCard, { isNewArrival } from '../components/ProductCard'
import { SITE, CATEGORY_SUGGESTIONS } from '../config/site'
import { useApp } from '../context/App'
import { money, buildInquiryMessage, buildOrderMessage, buildGeneralMessage, waLink } from '../lib/whatsapp'
import AdminPage from './Admin'

export const Admin = AdminPage

const Wrap = ({ children, className = '', id }) => <div id={id} className={`page-wrap mx-auto w-full max-w-[1440px] px-5 lg:px-10 ${className}`}>{children}</div>
const Spinner = () => <div className="grid min-h-64 place-items-center"><span className="loading-ring" aria-label="Loading"/></div>

function Empty({ title, text, cta = ['/shop', 'Explore collection'] }) {
  return <div className="mx-auto max-w-xl px-5 py-24 text-center">
    <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sand text-brand"><Watch size={27} strokeWidth={1.4}/></span>
    <h2 className="mt-6 font-display text-3xl text-ink">{title}</h2>
    <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">{text}</p>
    <Link to={cta[0]} className="btn-primary mt-7">{cta[1]} <ArrowUpRight size={16}/></Link>
  </div>
}

function DemoNotice() {
  return <div className="demo-notice"><span className="demo-banner-label">Demo catalogue</span><span>Sample watches and prices are for preview only. The shop owner should replace them with verified inventory before launch.</span></div>
}

function SectionHeading({ kicker, title, text, action }) {
  return <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
    <div>
      {kicker && <p className="eyebrow mb-3">{kicker}</p>}
      <h2 className="section-title">{title}</h2>
      {text && <p className="mt-3 max-w-xl text-sm leading-7 text-muted">{text}</p>}
    </div>
    {action}
  </div>
}

export function Home() {
  const { products, loading, usingDemoProducts } = useApp()
  const featured = useMemo(() => products.filter((product) => product.is_featured).slice(0, 4), [products])
  const arrivals = useMemo(() => products.filter(isNewArrival).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 4), [products])
  const categories = useMemo(() => [...new Set(products.map((product) => product.category).filter(Boolean))], [products])
  const heroProduct = products[0]

  return <>
    <Seo title="Wristwatch collection" description={SITE.description}/>
    <section className="hero-section relative overflow-hidden">
      <div className="hero-grain" aria-hidden="true"/>
      <Wrap className="hero-inner relative z-10 grid items-center gap-10 py-14 md:grid-cols-[1.05fr_.95fr] md:py-20 lg:py-24">
        <div className="hero-copy rise">
          <p className="eyebrow hero-eyebrow"><span className="eyebrow-line"/> A considered collection of timepieces</p>
          <h1 className="hero-title mt-6">Time is the <em>finest</em> detail.</h1>
          <p className="mt-6 max-w-lg text-base leading-8 text-white/65 sm:text-lg">Discover a watch that feels like you. Explore considered designs for everyday moments, special occasions and everything in between.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/shop" className="btn-gold">Explore the collection <ArrowUpRight size={17}/></Link>
            <Link to="/#categories" className="btn-outline-light">Browse categories <ArrowDown size={16}/></Link>
          </div>
          <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/15 pt-6 text-[11px] font-semibold uppercase tracking-[.18em] text-white/45">
            <span className="inline-flex items-center gap-2"><Clock3 size={14}/> Timeless design</span>
            <span className="inline-flex items-center gap-2"><Sparkles size={14}/> Curated styles</span>
            <span className="inline-flex items-center gap-2"><MessageCircle size={14}/> Personal assistance</span>
          </div>
        </div>
        <div className="hero-art rise" style={{ animationDelay: '.15s' }}>
          <div className="hero-orbit hero-orbit-one"/><div className="hero-orbit hero-orbit-two"/>
          <div className="hero-photo-frame">
            {heroProduct?.images?.[0] && <img src={heroProduct.images[0]} alt={heroProduct.name} fetchPriority="high" onError={(event) => { event.currentTarget.style.opacity = '0'; event.currentTarget.parentElement?.classList.add('image-missing') }}/>}
          </div>
          <div className="hero-caption-card">
            <span className="eyebrow text-accent">The edit</span>
            <span className="mt-1 block font-display text-xl text-ink">Details that stay with you.</span>
            <Link to="/shop" className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-brand">Discover more <ArrowUpRight size={14}/></Link>
          </div>
          <span className="hero-vertical-note">{SITE.name} · EST. FOR EVERY MOMENT</span>
        </div>
      </Wrap>
      <div className="hero-bottom-line"/>
    </section>

    {usingDemoProducts && <Wrap><DemoNotice/></Wrap>}

    <Wrap className="py-16 md:py-20" id="categories">
      <SectionHeading kicker="Find your style" title="A watch for every version of you." text="Explore the collection by the style that speaks to you."/>
      <div className="category-grid grid grid-cols-2 gap-3 md:grid-cols-4">
        {(categories.length ? categories : CATEGORY_SUGGESTIONS).slice(0, 8).map((category, index) => <Link key={category} to={`/shop?cat=${encodeURIComponent(category)}`} className={`category-tile category-tile-${index % 4}`}>
          <span className="category-number">0{index + 1}</span>
          <span className="font-display text-xl leading-tight sm:text-2xl">{category}</span>
          <span className="mt-5 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.18em]">Explore <ArrowUpRight size={13}/></span>
        </Link>)}
      </div>
    </Wrap>

    <section className="section-soft py-16 md:py-20">
      <Wrap>
        <SectionHeading kicker="The favourites" title="Hot-selling watches." text="A closer look at the pieces the shop has chosen to feature." action={<Link to="/shop" className="text-link">View all watches <ArrowUpRight size={15}/></Link>}/>
        {loading ? <Spinner/> : featured.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">{featured.map((product) => <ProductCard key={product.id} product={product}/>)}</div> : <div className="empty-strip"><p>Featured watches will appear here when the shop owner marks products as featured.</p><Link to="/shop" className="text-link">Explore all watches <ArrowRight size={15}/></Link></div>}
      </Wrap>
    </section>

    <Wrap className="py-16 md:py-20">
      <SectionHeading kicker="Just arrived" title="New to the collection." text="Recently added pieces, ready for a closer look." action={<Link to="/shop?sort=new" className="text-link">See the collection <ArrowUpRight size={15}/></Link>}/>
      {loading ? <Spinner/> : arrivals.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">{arrivals.map((product) => <ProductCard key={product.id} product={product}/>)}</div> : <div className="empty-strip"><p>New arrivals will appear here as the shop adds watches to the catalogue.</p></div>}
    </Wrap>

    <section className="story-band mx-5 overflow-hidden rounded-[28px] md:mx-10">
      <Wrap className="grid gap-8 py-12 md:grid-cols-[1fr_auto] md:items-center md:py-16">
        <div><p className="eyebrow text-accent">The way to shop</p><h2 className="mt-3 max-w-2xl font-display text-3xl leading-tight text-white sm:text-4xl">Find your watch. Compare your favourites. Make it yours.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-white/60">Take your time browsing. When you're ready, send your selection directly to the shop through WhatsApp and confirm the details with a real person.</p></div>
        <Link to="/compare" className="btn-gold whitespace-nowrap">Compare watches <GitCompareArrows size={16}/></Link>
      </Wrap>
    </section>

    <Wrap className="py-16 md:py-20">
      <SectionHeading kicker="A better way to choose" title="Thoughtful from first look to final choice."/>
      <div className="grid gap-8 sm:grid-cols-3">
        {[
          { icon: Search, title: 'Explore with ease', copy: 'Search the collection and filter by category, price and availability.' },
          { icon: GitCompareArrows, title: 'Compare your shortlist', copy: 'Put up to four watches side by side before making your decision.' },
          { icon: MessageCircle, title: 'Talk to the shop', copy: 'Ask questions and send your order request directly through WhatsApp.' },
        ].map(({ icon: Icon, title, copy }, index) => <div key={title} className="benefit-card">
          <span className="benefit-index">0{index + 1}</span><span className="benefit-icon"><Icon size={22} strokeWidth={1.5}/></span>
          <h3 className="mt-5 font-display text-2xl">{title}</h3><p className="mt-2 text-sm leading-7 text-muted">{copy}</p>
        </div>)}
      </div>
    </Wrap>
  </>
}

export function Shop() {
  const { products, loading, usingDemoProducts } = useApp()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState(searchParams.get('sort') || 'new')
  const [stockOnly, setStockOnly] = useState(false)
  const category = searchParams.get('cat') || 'All'
  const categories = ['All', ...new Set(products.map((product) => product.category).filter(Boolean))]

  const filtered = useMemo(() => {
    let result = products.filter((product) => {
      const matchesCategory = category === 'All' || product.category === category
      const searchText = `${product.name} ${product.category || ''} ${product.description || ''}`.toLowerCase()
      return matchesCategory && searchText.includes(query.toLowerCase().trim()) && (!stockOnly || product.in_stock)
    })
    if (sort === 'price-low') result = [...result].sort((a, b) => Number(a.price) - Number(b.price))
    if (sort === 'price-high') result = [...result].sort((a, b) => Number(b.price) - Number(a.price))
    if (sort === 'name') result = [...result].sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'featured') result = [...result].sort((a, b) => Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured)))
    if (sort === 'new') result = [...result].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    return result
  }, [products, category, query, stockOnly, sort])

  function changeCategory(value) {
    const next = new URLSearchParams(searchParams)
    if (value === 'All') next.delete('cat')
    else next.set('cat', value)
    setSearchParams(next)
  }

  return <>
    <Seo title="Shop all watches"/>
    <section className="page-hero">
      <Wrap className="py-14 md:py-20">
        <p className="eyebrow text-accent">The collection</p>
        <h1 className="mt-4 font-display text-5xl text-white sm:text-6xl">Find your <em className="text-accent">timepiece.</em></h1>
        <p className="mt-4 max-w-xl text-sm leading-7 text-white/60">Browse the full collection, narrow it down and compare the details that matter to you.</p>
      </Wrap>
    </section>
    {usingDemoProducts && <Wrap><DemoNotice/></Wrap>}
    <Wrap className="py-10 md:py-14">
      <div className="mb-7 flex flex-col gap-4 border-b border-line pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div><p className="eyebrow">Curated for you</p><p className="mt-2 text-sm text-muted">{filtered.length} {filtered.length === 1 ? 'watch' : 'watches'} in the collection</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:flex lg:items-center">
          <label className="search-field"><Search size={17}/><input aria-label="Search watches" placeholder="Search by name or style" value={query} onChange={(event) => setQuery(event.target.value)}/></label>
          <select aria-label="Filter by category" className="filter-select" value={category} onChange={(event) => changeCategory(event.target.value)}>{categories.map((item) => <option key={item} value={item}>{item === 'All' ? 'All categories' : item}</option>)}</select>
          <select aria-label="Sort watches" className="filter-select" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="new">Newest first</option><option value="featured">Featured first</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name A–Z</option>
          </select>
          <label className="stock-toggle"><input type="checkbox" checked={stockOnly} onChange={(event) => setStockOnly(event.target.checked)}/><span>In stock only</span></label>
        </div>
      </div>
      {loading ? <Spinner/> : filtered.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4">{filtered.map((product) => <ProductCard key={product.id} product={product}/>)}</div> : <Empty title="No watches found" text="Try another search or remove one of your filters to see more of the collection."/>}
    </Wrap>
  </>
}

export function Product() {
  const { id } = useParams()
  const { products, loading, add, compareIds, toggleCompare, toast, usingDemoProducts } = useApp()
  const [quantity, setQuantity] = useState(1)
  const [imageIndex, setImageIndex] = useState(0)
  const product = products.find((item) => String(item.id) === id)

  if (loading) return <Spinner/>
  if (!product) return <Empty title="Watch not found" text="This piece may have been removed from the collection."/>

  const image = product.images?.[imageIndex] || product.images?.[0]
  const inquiryLink = waLink(buildInquiryMessage(product, `${window.location.origin}/product/${product.id}`))
  const inComparison = compareIds.includes(product.id)

  function inquire() {
    if (!inquiryLink) return toast('The shop owner needs to add a WhatsApp number in the site settings.', 'err')
    window.open(inquiryLink, '_blank', 'noopener,noreferrer')
  }

  return <>
    <Seo title={product.name} description={product.description?.slice(0, 155) || SITE.description}/>
    <Wrap className="pt-28 pb-10 md:pt-32 md:pb-14">
      {usingDemoProducts && <DemoNotice/>}
      <Link to="/shop" className="back-link"><ArrowLeft size={15}/> Back to collection</Link>
      <div className="mt-7 grid gap-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-16">
        <div>
          <div className="product-detail-image"><img src={image} alt={product.name} onError={(event) => { event.currentTarget.style.opacity = '0'; event.currentTarget.parentElement?.classList.add('image-missing') }}/>
            {product.is_featured && <span className="product-badge product-badge-dark absolute left-4 top-4">Featured</span>}
            {!product.in_stock && <span className="product-badge product-badge-out absolute bottom-4 left-4">Out of stock</span>}
          </div>
          {product.images?.length > 1 && <div className="mt-3 flex gap-3">{product.images.map((src, index) => <button key={src} type="button" onClick={() => setImageIndex(index)} className={`h-20 w-20 overflow-hidden rounded-xl border-2 ${imageIndex === index ? 'border-brand' : 'border-transparent'}`} aria-label={`Show product image ${index + 1}`}><img src={src} alt="" className="h-full w-full object-cover"/></button>)}</div>}
        </div>
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="eyebrow">{product.category || 'Timepiece'} {isNewArrival(product) ? ' / New arrival' : ''}</p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-ink sm:text-5xl">{product.name}</h1>
          <p className="mt-5 text-2xl font-semibold tracking-tight text-ink">{money(product.price)}</p>
          <p className={`mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.15em] ${product.in_stock ? 'text-emerald-700' : 'text-red-700'}`}><span className={`h-2 w-2 rounded-full ${product.in_stock ? 'bg-emerald-600' : 'bg-red-600'}`}/>{product.in_stock ? 'Available now' : 'Currently unavailable'}</p>
          <p className="mt-7 border-t border-line pt-6 text-sm leading-8 text-muted">{product.description || 'Contact the shop for more information about this watch.'}</p>
          {product.in_stock && <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="quantity-control"><button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity"><Minus size={15}/></button><span>{quantity}</span><button type="button" onClick={() => setQuantity((value) => value + 1)} aria-label="Increase quantity"><Plus size={15}/></button></div>
            <button type="button" onClick={() => add(product, quantity)} className="btn-primary flex-1 sm:flex-none"><ShoppingBag size={17}/> Add to cart</button>
          </div>}
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={inquire} className="btn-whatsapp"><MessageCircle size={17}/> Ask on WhatsApp</button>
            <button type="button" onClick={() => toggleCompare(product)} className={`btn-secondary ${inComparison ? 'btn-secondary-active' : ''}`}><GitCompareArrows size={17}/>{inComparison ? 'Added to compare' : 'Add to compare'}</button>
          </div>
          <div className="mt-9 grid grid-cols-2 gap-4 border-t border-line pt-6 text-xs text-muted">
            <p className="flex items-start gap-2"><MessageCircle size={16} className="shrink-0 text-brand"/> Ask the shop to confirm availability.</p>
            <p className="flex items-start gap-2"><ShieldCheck size={16} className="shrink-0 text-brand"/> Order details confirmed directly with the shop.</p>
          </div>
        </div>
      </div>
    </Wrap>
  </>
}

export function Cart() {
  const { cart, setQty, remove, total, toast } = useApp()
  function orderOnWhatsApp() {
    const link = waLink(buildOrderMessage(cart, total))
    if (!link) return toast('The shop owner needs to add a WhatsApp number in the site settings.', 'err')
    window.open(link, '_blank', 'noopener,noreferrer')
  }

  if (!cart.length) return <><Seo title="Your bag"/><Empty title="Your bag is waiting." text="When a watch catches your eye, add it here. You can review your selection before sending it to the shop on WhatsApp."/></>

  return <>
    <Seo title="Your shopping bag"/>
    <Wrap className="pt-28 pb-10 md:pt-32 md:pb-14">
      <p className="eyebrow">Your selection</p><h1 className="mt-3 font-display text-4xl sm:text-5xl">Shopping bag.</h1>
      <div className="mt-9 grid gap-8 lg:grid-cols-[1fr_370px]">
        <div className="space-y-3">
          {cart.map((item) => <article key={item.id} className="cart-line">
            <div className="cart-line-image">{item.image && <img src={item.image} alt={item.name}/>}</div>
            <div className="min-w-0 flex-1">
              <p className="eyebrow">Selected timepiece</p><h2 className="mt-1 font-display text-xl leading-tight">{item.name}</h2>
              <p className="mt-2 text-sm font-semibold">{money(item.price)}</p>
              <div className="mt-4 inline-flex items-center gap-3 rounded-full border border-line px-2 py-1">
                <button type="button" onClick={() => setQty(item.id, item.qty - 1)} aria-label={`Decrease ${item.name} quantity`} className="quantity-mini"><Minus size={13}/></button>
                <span className="min-w-4 text-center text-sm">{item.qty}</span>
                <button type="button" onClick={() => setQty(item.id, item.qty + 1)} aria-label={`Increase ${item.name} quantity`} className="quantity-mini"><Plus size={13}/></button>
              </div>
            </div>
            <div className="flex flex-col items-end justify-between gap-4">
              <p className="font-semibold">{money(item.price * item.qty)}</p>
              <button type="button" onClick={() => remove(item.id)} className="remove-button" aria-label={`Remove ${item.name}`}><Trash2 size={16}/> Remove</button>
            </div>
          </article>)}
          <Link to="/shop" className="back-link inline-flex pt-3"><ArrowLeft size={15}/> Continue shopping</Link>
        </div>
        <aside className="cart-summary h-fit">
          <p className="eyebrow">Order summary</p><h2 className="mt-2 font-display text-2xl">Almost yours.</h2>
          <div className="mt-7 space-y-3 border-b border-line pb-5 text-sm">
            <div className="flex justify-between text-muted"><span>Items</span><span>{cart.reduce((sum, item) => sum + item.qty, 0)}</span></div>
            <div className="flex justify-between text-muted"><span>Subtotal</span><span>{money(total)}</span></div>
            <div className="flex justify-between text-muted"><span>Delivery</span><span>To be confirmed</span></div>
          </div>
          <div className="flex justify-between py-5 text-base font-semibold"><span>Total</span><span>{money(total)}</span></div>
          <button type="button" onClick={orderOnWhatsApp} className="btn-whatsapp w-full"><MessageCircle size={18}/> Order through WhatsApp</button>
          <p className="mt-4 text-center text-[11px] leading-6 text-muted">Your order is a request until the shop confirms availability, delivery and final details with you on WhatsApp.</p>
          <div className="mt-6 flex items-center justify-center gap-2 border-t border-line pt-5 text-[11px] text-muted"><ShieldCheck size={15}/> No online payment or checkout is collected here.</div>
        </aside>
      </div>
    </Wrap>
  </>
}

export function Compare() {
  const { compareProducts, removeFromCompare, clearCompare, add } = useApp()
  if (!compareProducts.length) return <><Seo title="Compare watches"/><Empty title="Your comparison is empty." text="Add up to four watches from the collection to compare their prices, categories and availability side by side." cta={['/shop', 'Choose watches']}/></>

  const rows = [
    { label: 'Price', value: (product) => <span className="font-semibold text-ink">{money(product.price)}</span> },
    { label: 'Category', value: (product) => product.category || 'Not specified' },
    { label: 'Availability', value: (product) => <span className={product.in_stock ? 'text-emerald-700' : 'text-red-700'}>{product.in_stock ? 'In stock' : 'Out of stock'}</span> },
    { label: 'Featured', value: (product) => product.is_featured ? 'Yes' : 'No' },
    { label: 'Description', value: (product) => <span className="leading-6">{product.description || 'No description provided.'}</span> },
  ]

  return <>
    <Seo title="Compare watches"/>
    <Wrap className="pt-28 pb-10 md:pt-32 md:pb-14">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="eyebrow">Side by side</p><h1 className="mt-3 font-display text-4xl sm:text-5xl">Compare watches.</h1><p className="mt-3 text-sm text-muted">Compare up to four pieces before choosing your favourite.</p></div>
        <div className="flex items-center gap-3"><span className="text-xs text-muted">{compareProducts.length} / 4 selected</span><button type="button" onClick={clearCompare} className="remove-button"><X size={15}/> Clear all</button></div>
      </div>
      <div className="comparison-scroll mt-9">
        <div className="comparison-grid" style={{ '--compare-count': compareProducts.length }}>
          <div className="comparison-label-column">
            <div className="comparison-label-top"><span className="eyebrow">Details</span></div>
            {rows.map((row) => <div key={row.label} className="comparison-row-label">{row.label}</div>)}
          </div>
          {compareProducts.map((product) => <div key={product.id} className="comparison-product-column">
            <div className="comparison-product-top">
              <button type="button" className="comparison-remove" onClick={() => removeFromCompare(product.id)} aria-label={`Remove ${product.name} from comparison`}><X size={15}/></button>
              <Link to={`/product/${product.id}`} className="comparison-image"><img src={product.images?.[0]} alt={product.name} onError={(event) => { event.currentTarget.style.opacity = '0'; event.currentTarget.parentElement?.classList.add('image-missing') }}/></Link>
              <Link to={`/product/${product.id}`} className="mt-4 block font-display text-xl leading-tight hover:text-brand">{product.name}</Link>
              <p className="mt-2 text-sm font-semibold">{money(product.price)}</p>
              <button type="button" disabled={!product.in_stock} onClick={() => add(product)} className="btn-primary mt-4 w-full !px-3 !py-2 text-xs"><Plus size={14}/> Add to cart</button>
            </div>
            {rows.map((row) => <div key={row.label} className="comparison-value">{row.value(product)}</div>)}
          </div>)}
        </div>
      </div>
      <p className="mt-5 text-xs leading-6 text-muted">Only information saved by the shop is shown. Technical specifications are not displayed unless the shop adds them to its product catalogue.</p>
      <Link to="/shop" className="back-link mt-7 inline-flex"><ArrowLeft size={15}/> Add another watch</Link>
    </Wrap>
  </>
}

export function About() {
  return <>
    <Seo title="About us"/>
    <section className="page-hero"><Wrap className="py-16 md:py-24"><p className="eyebrow text-accent">Our point of view</p><h1 className="mt-4 max-w-3xl font-display text-5xl leading-tight text-white sm:text-6xl">Good design is never <em className="text-accent">out of time.</em></h1><p className="mt-6 max-w-xl text-sm leading-8 text-white/60">{SITE.description}</p></Wrap></section>
    <Wrap className="grid gap-10 py-14 md:grid-cols-2 md:py-20">
      <div><p className="eyebrow">The collection</p><h2 className="mt-3 font-display text-4xl">A little more considered.</h2></div>
      <div className="space-y-5 text-sm leading-8 text-muted"><p>{SITE.name} is a place to explore wristwatches across different styles, from clean everyday designs to pieces that make a statement.</p><p>We believe choosing a watch should feel simple. Browse at your own pace, compare the pieces you like and reach out to the shop when you have a question.</p><p>Every order request is handled directly through WhatsApp, where the shop can confirm current availability, delivery details and any other questions before you decide.</p><Link to="/shop" className="btn-primary mt-2">Explore watches <ArrowUpRight size={16}/></Link></div>
    </Wrap>
  </>
}

export function Contact() {
  const { toast } = useApp()
  const link = waLink(buildGeneralMessage())
  function contact() {
    if (!link) return toast('The shop owner needs to add a WhatsApp number in the site settings.', 'err')
    window.open(link, '_blank', 'noopener,noreferrer')
  }
  return <>
    <Seo title="Contact"/>
    <section className="page-hero"><Wrap className="py-14 md:py-20"><p className="eyebrow text-accent">We're here to help</p><h1 className="mt-4 font-display text-5xl text-white sm:text-6xl">Let's talk <em className="text-accent">time.</em></h1><p className="mt-5 max-w-xl text-sm leading-8 text-white/60">Questions about a watch, availability or an order? Get in touch with the shop directly.</p></Wrap></section>
    <Wrap className="grid gap-8 py-12 md:grid-cols-[1.1fr_.9fr] md:py-16">
      <div className="contact-panel"><p className="eyebrow">Customer assistance</p><h2 className="mt-3 font-display text-3xl">A real conversation, not a checkout form.</h2><p className="mt-4 max-w-lg text-sm leading-8 text-muted">Send a message and ask about the watch you're interested in. The shop will confirm availability and help with the next steps.</p><button type="button" onClick={contact} className="btn-whatsapp mt-7"><MessageCircle size={17}/> Chat on WhatsApp</button>{!SITE.whatsappNumber && <p className="mt-3 text-xs text-amber-700">WhatsApp contact will be available after the shop number is configured.</p>}</div>
      <div className="contact-details">
        <p className="eyebrow">Shop details</p>
        {SITE.address && <div className="contact-detail-row"><span>Address</span><p>{SITE.address}</p></div>}
        {SITE.phoneDisplay && <div className="contact-detail-row"><span>Phone</span><p>{SITE.phoneDisplay}</p></div>}
        {SITE.email && <div className="contact-detail-row"><span>Email</span><a href={`mailto:${SITE.email}`}>{SITE.email}</a></div>}
        {!SITE.address && !SITE.phoneDisplay && !SITE.email && <p className="mt-6 text-sm leading-7 text-muted">Ask the shop for location and contact details through WhatsApp.</p>}
        {SITE.mapsQuery && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapsQuery)}`} target="_blank" rel="noreferrer" className="text-link mt-6 inline-flex">Find us on Google Maps <ArrowUpRight size={15}/></a>}
      </div>
    </Wrap>
  </>
}

export function Legal({ kind }) {
  const isPrivacy = kind === 'privacy'
  const content = isPrivacy ? [
    'The website stores your shopping bag and comparison list in your browser using local storage.',
    'When you choose to contact the shop or send an order request, the information in the message is shared with the shop through WhatsApp. This website does not process online payments.',
    'If Google sign-in is enabled, Supabase Authentication is used for the shop owner’s administration access. The website does not access your Gmail inbox or Google password.',
  ] : [
    'Products, prices and availability shown on the website are provided for browsing and may change.',
    'Sending a message through WhatsApp is an order request, not a confirmed order. The shop confirms availability, delivery details and any final terms directly with the customer.',
    'No online payment is collected by this website. Contact the shop for questions about delivery, returns or exchanges before ordering.',
  ]
  return <Wrap className="max-w-3xl pt-28 pb-14 md:pt-32"><Seo title={isPrivacy ? 'Privacy policy' : 'Terms'}/><p className="eyebrow">Information</p><h1 className="mt-3 font-display text-4xl">{isPrivacy ? 'Privacy policy.' : 'Terms of service.'}</h1><div className="mt-8 space-y-5 text-sm leading-8 text-muted">{content.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div><p className="mt-8 text-xs text-muted">This is starter wording. Review it against the shop's actual practices and local requirements before publishing.</p></Wrap>
}
