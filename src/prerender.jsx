import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import Landing from './pages/Landing'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Register from './pages/Register'

export { PUBLIC_PAGES, NOT_FOUND_TITLE, publicHead, hiddenHead, sitemap, robots } from './seo'

const PAGES = { '/': Landing, '/login': Login, '/register': Register }

// Used only by the build, to write pages as HTML
export const render = (path) => {
  const Page = PAGES[path] || NotFound
  return renderToString(<StaticRouter location={path}><Page /></StaticRouter>)
}
