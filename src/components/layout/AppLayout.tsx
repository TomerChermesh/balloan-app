import type * as React from 'react'
import { Outlet, ScrollRestoration } from 'react-router-dom'
import { AppHeader } from './AppHeader'
import { BuyMeACoffeeLink } from './BuyMeACoffeeLink'

export const AppLayout: React.FC = () => {
  return (
    <div className="flex min-h-dvh flex-col">
      <ScrollRestoration />
      <a href="#main" className="sr-only z-50 rounded-md bg-card px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:ring-2 focus:ring-ring">
        דילוג לתוכן הראשי
      </a>
      <AppHeader />
      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        <p className="mx-auto max-w-5xl px-4">
          Balloan הוא כלי סימולציה בלבד ואינו מהווה ייעוץ פיננסי. החישובים מבוססים על הנתונים שהזנתם ועל הנחות מפושטות.
          <span aria-hidden className="mx-2 text-border">
            |
          </span>
          <span dir="ltr" className="whitespace-nowrap">
            © 2026 by Tomer Chermesh
          </span>
        </p>
      </footer>
      <BuyMeACoffeeLink />
    </div>
  )
}
