'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

export default function PreviewClickBridge() {
  const searchParams = useSearchParams()
  const isPreview = searchParams.get('preview') === '1'

  useEffect(() => {
    if (!isPreview || window.self === window.top) return

    let hovered: HTMLElement | null = null

    function findEditableTarget(el: HTMLElement | null): HTMLElement | null {
      let cur = el
      while (cur && cur !== document.body) {
        // Always let real links, buttons, and form controls work normally
        if (['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(cur.tagName)) {
          return null
        }
        if (cur.dataset?.cmsKey) return cur
        if (['H1', 'H2', 'H3', 'P'].includes(cur.tagName)) {
          return cur
        }
        cur = cur.parentElement
      }
      return null
    }

    function handleMouseOver(e: MouseEvent) {
      const target = findEditableTarget(e.target as HTMLElement | null)
      if (hovered && hovered !== target) {
        hovered.style.outline = ''
        hovered.style.outlineOffset = ''
        hovered.style.cursor = ''
      }
      if (target) {
        target.style.outline = '2px dashed #642D92'
        target.style.outlineOffset = '4px'
        target.style.cursor = 'pointer'
        hovered = target
      }
    }

    function handleMouseOut() {
      if (hovered) {
        hovered.style.outline = ''
        hovered.style.outlineOffset = ''
        hovered.style.cursor = ''
        hovered = null
      }
    }

    function handleClick(e: MouseEvent) {
      const target = findEditableTarget(e.target as HTMLElement | null)
      if (!target) return

      e.preventDefault()
      e.stopPropagation()

      const key = target.dataset?.cmsKey || ''
      const text = (target.innerText || '').trim().slice(0, 120)
      const label =
        target.dataset?.cmsLabel ||
        text.split('\n')[0]?.slice(0, 50) ||
        'Selected Section'

      window.parent.postMessage(
        {
          type: 'CMS_PREVIEW_CLICK',
          key,
          label,
          text,
        },
        window.location.origin
      )
    }

    document.addEventListener('mouseover', handleMouseOver, true)
    document.addEventListener('mouseout', handleMouseOut, true)
    document.addEventListener('click', handleClick, true)

    return () => {
      document.removeEventListener('mouseover', handleMouseOver, true)
      document.removeEventListener('mouseout', handleMouseOut, true)
      document.removeEventListener('click', handleClick, true)
      handleMouseOut()
    }
  }, [isPreview])

  return null
}
