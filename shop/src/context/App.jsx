import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react'
import { supabase } from '../lib/supabase'
import { LOCAL_PRODUCTS } from '../config/site'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return value ?? fallback
  } catch {
    return fallback
  }
}

export function AppProvider({ children }) {
  const [cart, setCart] = useState(() => {
    const saved = readStorage('timeform-cart', readStorage('cart', []))
    return Array.isArray(saved) ? saved : []
  })
  const [compareIds, setCompareIds] = useState(() => {
    const saved = readStorage('timeform-compare', [])
    return Array.isArray(saved) ? saved : []
  })
  const [products, setProducts] = useState(LOCAL_PRODUCTS)
  const [usingDemoProducts, setUsingDemoProducts] = useState(true)
  const [loading, setLoading] = useState(Boolean(supabase))
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [authLoading, setAuthLoading] = useState(Boolean(supabase))
  const [toasts, setToasts] = useState([])

  const toast = useCallback((message, type = 'ok') => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((current) => [...current, { id, message, type }])
    window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 3600)
  }, [])

  useEffect(() => {
    try { localStorage.setItem('timeform-cart', JSON.stringify(cart)) } catch { /* Storage may be disabled. */ }
  }, [cart])

  useEffect(() => {
    try { localStorage.setItem('timeform-compare', JSON.stringify(compareIds)) } catch { /* Storage may be disabled. */ }
  }, [compareIds])

  const reload = useCallback(async () => {
    if (!supabase) {
      setProducts(LOCAL_PRODUCTS)
      setUsingDemoProducts(true)
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false })
      if (error) throw error
      // Demo data is a preview only. It is never mixed with a real catalogue.
      setProducts(data?.length ? data : LOCAL_PRODUCTS)
      setUsingDemoProducts(!data?.length)
    } catch (error) {
      toast(`Could not load the live catalogue. Showing the demo collection. ${error.message}`, 'err')
      setProducts(LOCAL_PRODUCTS)
      setUsingDemoProducts(true)
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => { reload() }, [reload])

  useEffect(() => {
    if (loading) return
    const validIds = new Set(products.map((product) => product.id))
    setCompareIds((current) => current.filter((id) => validIds.has(id)))
  }, [products, loading])

  useEffect(() => {
    if (!supabase) return undefined
    let alive = true
    const applySession = async (session) => {
      const currentUser = session?.user ?? null
      if (!alive) return
      setUser(currentUser)
      if (!currentUser) {
        setIsAdmin(false)
        setAuthLoading(false)
        return
      }
      const { data, error } = await supabase.from('profiles').select('is_admin').eq('id', currentUser.id).maybeSingle()
      if (!alive) return
      setIsAdmin(!error && Boolean(data?.is_admin))
      setAuthLoading(false)
    }
    supabase.auth.getSession().then(({ data }) => applySession(data.session)).catch(() => setAuthLoading(false))
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer profile lookup so it does not run inside Supabase's auth callback lock.
      Promise.resolve().then(() => applySession(session))
    })
    return () => {
      alive = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  const add = useCallback((product, quantity = 1) => {
    if (!product?.in_stock) {
      toast('This watch is currently out of stock.', 'err')
      return
    }
    const safeQuantity = Math.max(1, Math.floor(Number(quantity) || 1))
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id)
      if (existing) return current.map((item) => item.id === product.id ? { ...item, qty: item.qty + safeQuantity } : item)
      return [...current, {
        id: product.id,
        name: product.name,
        price: Number(product.price),
        image: product.images?.[0] || '',
        qty: safeQuantity,
      }]
    })
    toast(`${product.name} added to your bag.`)
  }, [toast])

  const setQty = useCallback((id, quantity) => {
    const next = Math.floor(Number(quantity) || 0)
    setCart((current) => next < 1
      ? current.filter((item) => item.id !== id)
      : current.map((item) => item.id === id ? { ...item, qty: next } : item))
  }, [])

  const remove = useCallback((id) => setCart((current) => current.filter((item) => item.id !== id)), [])
  const clear = useCallback(() => setCart([]), [])

  const toggleCompare = useCallback((product) => {
    setCompareIds((current) => {
      if (current.includes(product.id)) return current.filter((id) => id !== product.id)
      if (current.length >= 4) {
        toast('You can compare up to 4 watches at a time.', 'err')
        return current
      }
      toast(`${product.name} added to comparison.`)
      return [...current, product.id]
    })
  }, [toast])

  const removeFromCompare = useCallback((id) => setCompareIds((current) => current.filter((item) => item !== id)), [])
  const clearCompare = useCallback(() => setCompareIds([]), [])

  const signIn = useCallback(async () => {
    if (!supabase) return toast('Google sign-in is unavailable until Supabase is configured.', 'err')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/admin` },
    })
    if (error) toast(`Google sign-in failed: ${error.message}`, 'err')
  }, [toast])

  const signOut = useCallback(async () => {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) toast(`Could not sign out: ${error.message}`, 'err')
    else toast('You have been signed out.')
  }, [toast])

  const count = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart])
  const total = useMemo(() => cart.reduce((sum, item) => sum + item.qty * item.price, 0), [cart])
  const compareProducts = useMemo(() => compareIds.map((id) => products.find((product) => product.id === id)).filter(Boolean), [compareIds, products])

  const value = {
    cart, add, setQty, remove, clear, count, total,
    products, loading, reload, usingDemoProducts,
    compareIds, compareProducts, toggleCompare, removeFromCompare, clearCompare,
    user, isAdmin, authLoading, signIn, signOut,
    toast, toasts,
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
