// Only the public GitHub Pages build supplies a site ID. Leave previews alone.
(() => {
  const site = document.currentScript?.dataset.websiteId
  if (!site || location.origin !== 'https://c-box.github.io' ||
      navigator.globalPrivacyControl || ['1', 'yes'].includes(navigator.doNotTrack)) return

  const loader = document.createElement('script')
  loader.src = 'https://cloud.umami.is/script.js'
  loader.referrerPolicy = 'no-referrer'
  Object.assign(loader.dataset, {
    websiteId: site,
    domains: location.hostname,
    // Filtering the archive replaces the query string on each keystroke.
    // Send one pageview per document, with no queries or fragment identifiers.
    autoTrack: 'false',
    excludeSearch: 'true',
    excludeHash: 'true',
    doNotTrack: 'true',
  })

  loader.addEventListener('load', () => {
    const tracker = window.umami
    if (!tracker?.track) return
    tracker.track()

    let openFigure
    function recordClick(event) {
      if (event.type === 'auxclick' && event.button !== 1) return
      const link = event.target.closest?.('a')
      if (!link) return
      const article = link.closest('article.paper')
      if (article) {
        const paper = article.querySelector('h3').textContent.trim()
        if (link.matches('.zoom')) {
          openFigure = paper
          tracker.track('Figure', { paper })
        } else if (link.closest('h3')) {
          tracker.track('Paper', { paper })
        } else if (link.closest('.resources')) {
          tracker.track(link.textContent.trim(), { paper })
        } else if (link.closest('.award')) {
          tracker.track('Award', { paper })
        }
      } else if (link.closest('.figure-info') && openFigure) {
        tracker.track('PDF', { paper: openFigure })
      } else if (link.closest('.social, .result-count')) {
        tracker.track(link.textContent.trim())
      } else if (link.matches('.zoom')) {
        tracker.track(link.closest('.pudding') ? 'Pudding' : 'Coast')
      } else if (link.matches('.home a.all')) {
        tracker.track('All publications')
      }
    }
    // A passive observer keeps navigation and the site's image dialogs independent.
    for (const type of ['click', 'auxclick']) {
      document.addEventListener(type, recordClick, { capture: true, passive: true })
    }
  })
  document.head.append(loader)
})()
