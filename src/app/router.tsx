import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { LoadingState } from '@/components/ui/states'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RouteErrorPage } from './RouteErrorPage'

export const router = createBrowserRouter([
  { path: '/', lazy: async () => ({ Component: (await import('@/pages/LoginPage')).LoginPage }) },
  { path: '/login', lazy: async () => ({ Component: (await import('@/pages/LoginPage')).LoginPage }) },
  {
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <AppLayout />,
        hydrateFallbackElement: <LoadingState />,
        children: [
          { path: '/dashboard', lazy: async () => ({ Component: (await import('@/pages/DashboardPage')).DashboardPage }) },
          { path: '/loans/new', lazy: async () => ({ Component: (await import('@/pages/NewLoanPage')).NewLoanPage }) },
          { path: '/loans/:loanId', lazy: async () => ({ Component: (await import('@/pages/LoanDetailsPage')).LoanDetailsPage }) },
          { path: '/loans/:loanId/edit', lazy: async () => ({ Component: (await import('@/pages/EditLoanPage')).EditLoanPage }) },
          { path: '/compare', lazy: async () => ({ Component: (await import('@/pages/ComparePage')).ComparePage }) },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
