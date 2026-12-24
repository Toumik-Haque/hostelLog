// Jump straight to the top. The site scrolls smoothly by default, which would show the new page part-way down first.
// Returns nothing on purpose: newer browsers return a promise from scrollTo, and effects must not return one.
export const scrollToTop = () => {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
}
