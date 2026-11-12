import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ImagePlus, Pencil, Plus, RefreshCw, ShieldCheck, Star, Trash2, UploadCloud, X } from 'lucide-react'
import Seo from '../components/Seo'
import { useApp } from '../context/App'
import { supabase } from '../lib/supabase'
import { money } from '../lib/whatsapp'
import { CATEGORY_SUGGESTIONS } from '../config/site'

const blankForm = {
  name: '', category: '', price: '', description: '',
  in_stock: true, is_featured: false, images: [],
}
const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

export default function Admin() {
  const { user, isAdmin, authLoading, products, usingDemoProducts, reload, toast, signIn } = useApp()
  const [form, setForm] = useState(blankForm)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  if (!supabase) return <>
    <Seo title="Admin dashboard"/>
    <div className="mx-auto max-w-2xl px-5 py-20 text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sand text-brand"><ShieldCheck size={27}/></span><h1 className="mt-6 font-display text-4xl">Admin setup required.</h1><p className="mt-4 text-sm leading-7 text-muted">Connect your Supabase project by adding the public project URL and anon key to your environment variables. The admin dashboard will become available after configuration.</p><Link to="/" className="btn-primary mt-7">Back to store</Link></div>
  </>

  if (authLoading) return <><Seo title="Admin dashboard"/><div className="grid min-h-[55vh] place-items-center"><span className="loading-ring"/></div></>

  if (!user) return <>
    <Seo title="Admin sign in"/>
    <div className="mx-auto max-w-xl px-5 py-20 text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sand text-brand"><ShieldCheck size={27}/></span><p className="eyebrow mt-6">Owner access</p><h1 className="mt-3 font-display text-4xl">Welcome back.</h1><p className="mt-4 text-sm leading-7 text-muted">Sign in with the Google account that has been authorised as the shop administrator.</p><button type="button" onClick={signIn} className="btn-primary mt-7">Continue with Google</button></div>
  </>

  if (!isAdmin) return <>
    <Seo title="Admin access"/>
    <div className="mx-auto max-w-2xl px-5 py-20 text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-amber-50 text-amber-700"><ShieldCheck size={27}/></span><h1 className="mt-6 font-display text-4xl">Administrator access needed.</h1><p className="mt-4 text-sm leading-7 text-muted">You are signed in as <strong>{user.email}</strong>, but this account is not marked as an administrator yet. After confirming this is the owner's account, run the following SQL in Supabase SQL Editor:</p><pre className="my-6 overflow-x-auto rounded-xl bg-ink p-4 text-left text-xs leading-6 text-white"><code>{`update public.profiles\nset is_admin = true\nwhere email = '${user.email}';`}</code></pre><p className="text-xs leading-6 text-muted">Then refresh this page. Do not promote accounts you do not control.</p><Link to="/" className="btn-secondary mt-7">Back to store</Link></div>
  </>

  const realProducts = usingDemoProducts ? [] : products
  const categories = [...new Set(realProducts.map((product) => product.category).filter(Boolean))]

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function uploadImages(event) {
    const selectedFiles = [...(event.target.files || [])]
    event.target.value = ''
    if (!selectedFiles.length) return
    if (form.images.length + selectedFiles.length > 8) {
      toast('You can add up to 8 images per watch.', 'err')
      return
    }
    const validFiles = selectedFiles.filter((file) => {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast(`${file.name}: use JPG, PNG, WEBP or AVIF images.`, 'err')
        return false
      }
      if (file.size > MAX_IMAGE_SIZE) {
        toast(`${file.name}: image must be 5 MB or smaller.`, 'err')
        return false
      }
      return true
    })
    if (!validFiles.length) return

    setUploading(true)
    const uploadedUrls = []
    try {
      for (const file of validFiles) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-90)
        const path = `${user.id}/${crypto.randomUUID()}-${safeName}`
        const { error } = await supabase.storage.from('product-images').upload(path, file, {
          cacheControl: '3600', upsert: false, contentType: file.type,
        })
        if (error) {
          toast(`Could not upload ${file.name}: ${error.message}`, 'err')
          continue
        }
        const { data } = supabase.storage.from('product-images').getPublicUrl(path)
        if (data?.publicUrl) uploadedUrls.push(data.publicUrl)
      }
      if (uploadedUrls.length) {
        updateField('images', [...form.images, ...uploadedUrls])
        toast(`${uploadedUrls.length} image${uploadedUrls.length === 1 ? '' : 's'} uploaded successfully.`)
      }
    } catch (error) {
      toast(`Image upload failed: ${error.message}`, 'err')
    } finally {
      setUploading(false)
    }
  }

  async function saveProduct(event) {
    event.preventDefault()
    const price = Number(form.price)
    if (!form.name.trim()) return toast('Enter a product name.', 'err')
    if (!form.category.trim()) return toast('Choose or enter a category.', 'err')
    if (form.price === '' || !Number.isFinite(price) || price < 0) return toast('Enter a valid price in PKR.', 'err')
    if (!form.images.length) return toast('Upload at least one product image.', 'err')

    const row = {
      name: form.name.trim(),
      category: form.category.trim(),
      price,
      description: form.description.trim(),
      images: form.images,
      in_stock: Boolean(form.in_stock),
      is_featured: Boolean(form.is_featured),
    }

    setBusy(true)
    try {
      const result = form.id
        ? await supabase.from('products').update(row).eq('id', form.id)
        : await supabase.from('products').insert(row)
      if (result.error) throw result.error
      toast(form.id ? 'Watch updated successfully.' : 'Watch added successfully.')
      setForm(blankForm)
      await reload()
    } catch (error) {
      if (error.message?.toLowerCase().includes('is_featured')) {
        toast('Run supabase/migrations/20261112_add_featured.sql in Supabase, then try again.', 'err')
      } else {
        toast(`Could not save the watch: ${error.message}`, 'err')
      }
    } finally {
      setBusy(false)
    }
  }

  function editProduct(product) {
    setForm({
      id: product.id,
      name: product.name || '',
      category: product.category || '',
      price: String(product.price ?? ''),
      description: product.description || '',
      images: Array.isArray(product.images) ? product.images : [],
      in_stock: Boolean(product.in_stock),
      is_featured: Boolean(product.is_featured),
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return
    const { error } = await supabase.from('products').delete().eq('id', product.id)
    if (error) return toast(`Could not delete the watch: ${error.message}`, 'err')
    toast('Watch deleted.')
    if (form.id === product.id) setForm(blankForm)
    await reload()
  }

  async function refreshProducts() {
    setRefreshing(true)
    await reload()
    setRefreshing(false)
  }

  return <>
    <Seo title="Admin dashboard"/>
    <section className="page-hero"><div className="mx-auto max-w-[1440px] px-5 py-10 lg:px-10"><p className="eyebrow text-accent">Owner workspace</p><div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h1 className="font-display text-4xl text-white sm:text-5xl">Manage your collection.</h1><p className="mt-3 text-sm text-white/60">Signed in as {user.email}</p></div><button type="button" onClick={refreshProducts} className="btn-outline-light self-start"><RefreshCw size={15} className={refreshing ? 'animate-spin' : ''}/> Refresh catalogue</button></div></div></section>

    <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-10 lg:grid-cols-[410px_1fr] lg:px-10">
      <section className="admin-form-card h-fit">
        <div className="flex items-start justify-between gap-4"><div><p className="eyebrow">Product management</p><h2 className="mt-2 font-display text-2xl">{form.id ? 'Edit watch' : 'Add a new watch'}</h2></div><span className="admin-form-icon"><ImagePlus size={20}/></span></div>
        {usingDemoProducts && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-6 text-amber-800">The public shop is currently showing demo products. Add your first real product here; demo products will then be replaced by your live catalogue.</p>}
        <form onSubmit={saveProduct} className="mt-6 space-y-4">
          <div><label htmlFor="product-name" className="form-label">Product name *</label><input id="product-name" className="form-input" required maxLength={100} value={form.name} onChange={(event) => updateField('name', event.target.value)} placeholder="e.g. Classic Silver Watch"/></div>
          <div><label htmlFor="product-category" className="form-label">Category *</label><input id="product-category" className="form-input" required list="product-categories" maxLength={60} value={form.category} onChange={(event) => updateField('category', event.target.value)} placeholder="Select or type a category"/><datalist id="product-categories">{[...new Set([...CATEGORY_SUGGESTIONS, ...categories])].map((category) => <option key={category} value={category}/>)}</datalist></div>
          <div><label htmlFor="product-price" className="form-label">Price (PKR) *</label><div className="relative"><span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted">Rs.</span><input id="product-price" className="form-input !pl-11" type="number" min="0" step="1" required value={form.price} onChange={(event) => updateField('price', event.target.value)} placeholder="4500"/></div></div>
          <div><label htmlFor="product-description" className="form-label">Description</label><textarea id="product-description" className="form-input min-h-28 resize-y" maxLength={1200} value={form.description} onChange={(event) => updateField('description', event.target.value)} placeholder="Describe the watch. Only add specifications you have verified."/></div>

          <div>
            <div className="mb-2 flex items-center justify-between"><label className="form-label !mb-0">Product images *</label><span className="text-[11px] text-muted">Up to 8 · 5 MB each</span></div>
            <label className="upload-dropzone">
              <UploadCloud size={21}/><span className="mt-2 text-sm font-semibold">{uploading ? 'Uploading images…' : 'Choose product photos'}</span><span className="mt-1 text-[11px] text-muted">JPG, PNG, WEBP or AVIF</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={uploadImages} disabled={uploading || form.images.length >= 8} className="sr-only"/>
            </label>
            {form.images.length > 0 && <div className="mt-3 grid grid-cols-4 gap-2">{form.images.map((src, index) => <div key={`${src}-${index}`} className="relative aspect-square overflow-hidden rounded-lg bg-sand"><img src={src} alt={`Product preview ${index + 1}`} className="h-full w-full object-cover"/><button type="button" onClick={() => updateField('images', form.images.filter((_, imageIndex) => imageIndex !== index))} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white text-red-700 shadow" aria-label={`Remove image ${index + 1}`}><X size={13}/></button></div>)}</div>}
          </div>

          <div className="space-y-3 rounded-xl bg-[#f7f5f1] p-4">
            <label className="admin-check-row"><input type="checkbox" checked={form.in_stock} onChange={(event) => updateField('in_stock', event.target.checked)}/><span><strong>In stock</strong><small>Customers can add this watch to their bag.</small></span></label>
            <label className="admin-check-row"><input type="checkbox" checked={form.is_featured} onChange={(event) => updateField('is_featured', event.target.checked)}/><span><strong>Feature this watch</strong><small>Show it in the Hot-selling section.</small></span></label>
          </div>

          <div className="flex gap-2 pt-2"><button type="submit" disabled={busy || uploading} className="btn-primary flex-1">{busy ? 'Saving…' : form.id ? 'Save changes' : 'Add product'} <Plus size={16}/></button>{form.id && <button type="button" onClick={() => setForm(blankForm)} className="btn-secondary">Cancel</button>}</div>
        </form>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between gap-4"><div><p className="eyebrow">Your inventory</p><h2 className="mt-2 font-display text-3xl">Products <span className="text-muted">({realProducts.length})</span></h2></div><span className="text-xs text-muted">Changes save to Supabase</span></div>
        {realProducts.length ? <div className="space-y-3">{realProducts.map((product) => <article key={product.id} className="admin-product-row">
          <div className="admin-product-image">{product.images?.[0] && <img src={product.images[0]} alt={product.name} onError={(event) => { event.currentTarget.style.opacity = '0'; event.currentTarget.parentElement?.classList.add('image-missing') }}/>}</div>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-display text-xl leading-tight">{product.name}</h3>{product.is_featured && <span className="admin-featured"><Star size={11} fill="currentColor"/> Featured</span>}</div><p className="mt-1 text-xs text-muted">{product.category} · {money(product.price)}</p><p className={`mt-2 text-[10px] font-bold uppercase tracking-[.15em] ${product.in_stock ? 'text-emerald-700' : 'text-red-700'}`}>{product.in_stock ? 'In stock' : 'Out of stock'}</p></div>
          <div className="flex shrink-0 items-center gap-1"><button type="button" onClick={() => editProduct(product)} className="admin-icon-button" aria-label={`Edit ${product.name}`}><Pencil size={16}/></button><button type="button" onClick={() => deleteProduct(product)} className="admin-icon-button admin-delete-button" aria-label={`Delete ${product.name}`}><Trash2 size={16}/></button></div>
        </article>)}</div> : <div className="admin-empty"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sand text-brand"><ImagePlus size={23}/></span><h3 className="mt-4 font-display text-2xl">Your catalogue starts here.</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-7 text-muted">Add your first real watch using the form. Once saved, the demo catalogue will no longer appear to customers.</p></div>}
      </section>
    </div>
  </>
}
