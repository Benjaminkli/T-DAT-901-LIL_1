import { Outlet, createRootRoute } from '@tanstack/react-router'
import { NotFoundPage } from '@/routes/404'

function RootLayout() {
  return (
    <main className='min-h-screen w-full'>

      {/* Main Content */}
      <div className='container mx-auto p-4'>
        <Outlet />
      </div>
    </main>
  )
}

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: () => {
    return (
      <NotFoundPage />
    )
  },
})