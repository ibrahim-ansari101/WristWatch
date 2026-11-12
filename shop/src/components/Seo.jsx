import { useEffect } from 'react'
import { SITE } from '../config/site'
export default function Seo({ title, description }) {
  useEffect(() => { document.title = title ? `${title} | ${SITE.name}` : `${SITE.name} | ${SITE.tagline}`
    const m = document.querySelector('meta[name=description]'); if (m) m.content = description || SITE.description }, [title, description])
  return null
}
