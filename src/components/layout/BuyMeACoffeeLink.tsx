import { CoffeeIcon } from 'lucide-react'
import type * as React from 'react'
import { useEffect, useState } from 'react'
import { BUY_ME_A_COFFEE_URL } from '@/constants/support'

const BASE_GAP_PX = 24

/** Always-visible floating support button that lifts smoothly above the footer. */
export const BuyMeACoffeeLink: React.FC = () => {
  const [bottom, setBottom] = useState(BASE_GAP_PX)

  useEffect(() => {
    const footer = document.querySelector('footer')
    if (!footer) return

    const update = () => {
      const { top } = footer.getBoundingClientRect()
      const overlap = Math.max(0, window.innerHeight - top)
      setBottom(BASE_GAP_PX + overlap)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30">
      <div className="mx-auto flex max-w-7xl justify-end px-4 sm:px-6" style={{ paddingBottom: bottom }}>
        <a
          href={BUY_ME_A_COFFEE_URL}
          target="_blank"
          rel="noopener noreferrer"
          dir="ltr"
          aria-label="Buy me a coffee"
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border bg-card/95 px-3.5 py-2.5 text-sm font-medium text-foreground shadow-[0_1px_2px_rgba(20,40,59,0.06),0_8px_24px_rgba(20,40,59,0.10)] backdrop-blur transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
        >
          <CoffeeIcon className="size-4 text-primary" aria-hidden />
          Buy me a coffee
        </a>
      </div>
    </div>
  )
}
