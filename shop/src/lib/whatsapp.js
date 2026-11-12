import { SITE } from '../config/site'

export const money = (amount) => `${SITE.currency} ${Number(amount || 0).toLocaleString('en-PK')}`

export function waLink(message) {
  const number = SITE.whatsappNumber
  if (!number) return null
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export function buildInquiryMessage(product, productUrl = '') {
  return [
    `Hello! I am interested in the ${product.name}.`,
    `Price: ${money(product.price)}`,
    productUrl ? `Product link: ${productUrl}` : '',
    'Could you please share more details and confirm availability?',
  ].filter(Boolean).join('\n')
}

export function buildOrderMessage(items, total) {
  const lines = items.map((item, index) => `${index + 1}. ${item.name} — ${money(item.price)} x ${item.qty} = ${money(item.price * item.qty)}`)
  return [
    'Hello! I would like to place an order.',
    '',
    'ORDER DETAILS',
    ...lines,
    '',
    `Total: ${money(total)}`,
    '',
    'Please confirm availability and delivery details. Thank you!',
  ].join('\n')
}

export function buildGeneralMessage() {
  return 'Hello! I would like to know more about your watch collection.'
}
