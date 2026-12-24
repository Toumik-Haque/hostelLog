import { QUESTIONS } from './content/questions.js'

// The address search engines should know. Change it here if the site moves to its own domain.
export const SITE_URL = 'https://hostellog.netlify.app'

const HOME_DESCRIPTION =
  'hostelLog is the hostel management system for the three AGEMC campus hostels in Alipurduar: live attendance, fees, meal counts and hosteller records.'

// Public pages. Each one is written as ready HTML by the build and listed in the sitemap.
export const PUBLIC_PAGES = {
  '/': {
    title: 'hostelLog | Hostel Management System for AGEMC',
    description: HOME_DESCRIPTION
  },
  '/login': {
    title: 'Sign in | hostelLog',
    description: 'Sign in to hostelLog as a hosteller or hostel administration to manage attendance, fees and payment proofs for AGEMC hostels.'
  },
  '/register': {
    title: 'Create an account | hostelLog',
    description: 'Join your AGEMC hostel on hostelLog with your Hostel ID, or register a hostel to manage attendance, fees and hostellers online.'
  }
}

const PRIVATE_TITLES = {
  '/hostel': 'Hostel dashboard | hostelLog',
  '/user': 'My dashboard | hostelLog',
  '/admin': 'Admin | hostelLog',
  '/admin-login': 'Admin sign in | hostelLog'
}

export const NOT_FOUND_TITLE = 'Page not found | hostelLog'

const canonicalUrl = (path) => `${SITE_URL}${path}`

// Keeps the tags right while people move between pages without a reload
export const applySeo = (pathname) => {
  const path = pathname.toLowerCase().replace(/(.)\/+$/, '$1')
  const page = PUBLIC_PAGES[path]
  document.title = page?.title || PRIVATE_TITLES[path] || NOT_FOUND_TITLE

  const set = (selector, tag, attributes) => {
    let el = document.head.querySelector(selector)
    if (!attributes) return el?.remove()
    if (!el) el = document.head.appendChild(document.createElement(tag))
    Object.entries(attributes).forEach(([name, value]) => el.setAttribute(name, value))
  }
  set('meta[name="description"]', 'meta', page && { name: 'description', content: page.description })
  set('link[rel="canonical"]', 'link', page && { rel: 'canonical', href: canonicalUrl(path) })
  set('meta[name="robots"]', 'meta', { name: 'robots', content: page ? 'index, follow, max-image-preview:large' : 'noindex' })
}

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const structuredData = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'hostelLog',
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/icon-512.png`,
      email: 'hostellog.agemc@gmail.com',
      founder: { '@type': 'Person', name: 'Toumik Haque', sameAs: 'https://www.linkedin.com/in/toumik' }
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'hostelLog',
      alternateName: ['Hostel Log', 'hostelLog AGEMC'],
      url: `${SITE_URL}/`,
      inLanguage: 'en-IN',
      publisher: { '@id': `${SITE_URL}/#organization` }
    },
    {
      '@type': 'WebApplication',
      name: 'hostelLog',
      url: `${SITE_URL}/`,
      description: HOME_DESCRIPTION,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      image: `${SITE_URL}/og-image.png`,
      audience: { '@type': 'Audience', audienceType: 'Hostellers and hostel administration of Alipurduar Government Engineering and Management College' },
      publisher: { '@id': `${SITE_URL}/#organization` }
    },
    {
      '@type': 'FAQPage',
      mainEntity: QUESTIONS.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a }
      }))
    }
  ]
})

// Head tags for one public page, used by the build
export const publicHead = (path) => {
  const { title, description } = PUBLIC_PAGES[path]
  const image = `${SITE_URL}/og-image.png`
  const property = (name, content) => `<meta property="${name}" content="${escape(content)}" />`
  const name = (key, content) => `<meta name="${key}" content="${escape(content)}" />`
  return [
    `<title>${escape(title)}</title>`,
    name('description', description),
    name('robots', 'index, follow, max-image-preview:large'),
    `<link rel="canonical" href="${canonicalUrl(path)}" />`,
    property('og:type', 'website'),
    property('og:site_name', 'hostelLog'),
    property('og:locale', 'en_IN'),
    property('og:title', title),
    property('og:description', description),
    property('og:url', canonicalUrl(path)),
    property('og:image', image),
    property('og:image:width', '1200'),
    property('og:image:height', '630'),
    property('og:image:alt', 'hostelLog, the hostel management system for AGEMC'),
    name('twitter:card', 'summary_large_image'),
    path === '/' && `<script type="application/ld+json">${JSON.stringify(structuredData()).replace(/</g, '\\u003c')}</script>`
  ].filter(Boolean).join('\n  ')
}

export const hiddenHead = (title) => `<title>${escape(title)}</title>\n  <meta name="robots" content="noindex" />`

export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(PUBLIC_PAGES).map((path) => `  <url><loc>${canonicalUrl(path)}</loc></url>`).join('\n')}
</urlset>
`

// Private pages are not blocked here: search engines must be able to open them to read "noindex"
export const robots = () => `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`
