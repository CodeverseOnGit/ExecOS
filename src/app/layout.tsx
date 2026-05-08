import type { Metadata } from 'next'
import { AuthProvider } from '@/components/AuthProvider'
import { RefreshProvider } from '@/components/RefreshProvider'
import './globals.css'

export const metadata: Metadata = {
  title: 'ExecOS',
  description: 'Turn your goals into daily tasks',
  icons: {
    icon: '/logo.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <RefreshProvider>{children}</RefreshProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
