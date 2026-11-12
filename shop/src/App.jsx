import { Routes, Route, Link, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Seo from './components/Seo'
import { Home, Shop, Product, Cart, Compare, About, Contact, Legal, Admin } from './pages'

const NotFound = () => <div className="px-5 py-28 text-center"><Seo title="Page not found"/><p className="eyebrow">404 error</p><h1 className="mt-3 font-display text-4xl">This page is off the dial.</h1><p className="mt-3 text-sm text-muted">The page you are looking for could not be found.</p><Link className="btn-primary mt-7" to="/">Back to home</Link></div>

export default function App() {
  return <Routes><Route element={<Layout/>}>
    <Route index element={<Home/>}/>
    <Route path="shop" element={<Shop/>}/>
    <Route path="product/:id" element={<Product/>}/>
    <Route path="cart" element={<Cart/>}/>
    <Route path="compare" element={<Compare/>}/>
    <Route path="about" element={<About/>}/>
    <Route path="contact" element={<Contact/>}/>
    <Route path="privacy" element={<Legal kind="privacy"/>}/>
    <Route path="terms" element={<Legal kind="terms"/>}/>
    <Route path="admin" element={<Admin/>}/>
    <Route path="checkout" element={<Navigate to="/cart" replace/>}/>
    <Route path="home" element={<Navigate to="/" replace/>}/>
    <Route path="*" element={<NotFound/>}/>
  </Route></Routes>
}
