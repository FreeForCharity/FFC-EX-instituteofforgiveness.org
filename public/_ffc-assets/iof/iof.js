/* Menu, submenus, search box and back-to-top arrow. */
(function () {
  var header = document.querySelector('.iof-header')
  if (!header) return
  var menuButton = header.querySelector('.iof-menu-toggle')
  var searchButton = header.querySelector('.iof-search-toggle')
  var subButtons = [].slice.call(header.querySelectorAll('.iof-sub-toggle'))

  function isOpen(button) {
    return button.getAttribute('aria-expanded') === 'true'
  }
  function set(button, open) {
    button.setAttribute('aria-expanded', open ? 'true' : 'false')
  }
  function closeSubs(except) {
    subButtons.forEach(function (b) {
      if (b !== except) set(b, false)
    })
  }

  menuButton.addEventListener('click', function () {
    var open = !isOpen(menuButton)
    set(menuButton, open)
    header.classList.toggle('iof-menu-open', open)
  })
  subButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      closeSubs(b)
      set(b, !isOpen(b))
    })
  })
  searchButton.addEventListener('click', function () {
    var open = !isOpen(searchButton)
    closeSubs()
    set(searchButton, open)
    header.classList.toggle('iof-search-open', open)
    if (open) document.getElementById('iof-search-field').focus()
  })
  document.addEventListener('click', function (e) {
    if (!header.contains(e.target)) closeSubs()
  })
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return
    closeSubs()
    if (isOpen(searchButton)) {
      searchButton.click()
      searchButton.focus()
    } else if (isOpen(menuButton)) {
      menuButton.click()
      menuButton.focus()
    }
  })

  var up = document.getElementById('btn-scrollup')
  if (up) {
    var onScroll = function () {
      up.classList.toggle('iof-show', window.pageYOffset > 600)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
  }
})()
