// The WordPress shop sorted on the server. These are the orders it gave on
// Dec 22, 2026; each entry is the start of a product's name.
;(() => {
  const ORDERS = {
    popularity: ['Membership', 'In-Kind', 'E-Gift', 'State', 'Notary', 'Mobile'],
    rating: ['Membership', 'In-Kind', 'E-Gift', 'State', 'Notary', 'Mobile'],
    date: ['Membership', 'In-Kind', 'E-Gift', 'Mobile', 'State', 'Notary'],
    price: ['E-Gift', 'In-Kind', 'Membership', 'Notary', 'Mobile', 'State'],
    'price-desc': ['State', 'Mobile', 'Notary', 'Membership', 'In-Kind', 'E-Gift'],
  }
  const list = document.querySelector('ul.products')
  const menu = document.querySelector('.iof-ordering select')
  if (!list || !menu) return
  const original = [...list.querySelectorAll(':scope > li.product')]
  const columns = Number((list.className.match(/columns-(\d+)/) || [])[1]) || 4
  const rank = (item, order) => {
    const name = item.querySelector('h2').textContent.trim()
    const at = order.findIndex((start) => name.startsWith(start))
    return at < 0 ? order.length : at
  }
  menu.addEventListener('change', () => {
    const order = ORDERS[menu.value]
    const sorted = order
      ? [...original].sort((a, b) => rank(a, order) - rank(b, order))
      : original
    sorted.forEach((item, i) => {
      item.classList.toggle('first', i % columns === 0)
      item.classList.toggle('last', i % columns === columns - 1)
      list.append(item)
    })
  })
})()
