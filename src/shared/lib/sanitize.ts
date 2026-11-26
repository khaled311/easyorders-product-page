import DOMPurify from 'dompurify'

const ALLOWED_TAGS = ['p', 'br', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 'a', 'span']
const ALLOWED_ATTR = ['href', 'target', 'rel']

let hooked = false
function ensureLinkHook() {
  if (hooked) return
  hooked = true
  // Merchant links open in a new tab and never get a handle on this window.
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A') {
      node.setAttribute('target', '_blank')
      node.setAttribute('rel', 'noopener noreferrer nofollow')
    }
  })
}

/**
 * Cleans merchant-authored HTML: strips scripts, inline styles and unknown tags, and drops the
 * empty `<p><br></p>` paragraphs WYSIWYG editors leave behind.
 */
export function sanitizeRichText(html: string): string {
  ensureLinkHook()
  const clean = DOMPurify.sanitize(html, { ALLOWED_TAGS, ALLOWED_ATTR })
  return clean.replace(/<p>(\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, '').trim()
}

/** Plain-text version, used for meta descriptions and length checks. */
export function toPlainText(html: string): string {
  const doc = new DOMParser().parseFromString(sanitizeRichText(html), 'text/html')
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim()
}
