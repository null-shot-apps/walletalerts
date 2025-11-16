import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'WalletAlerts - Web3 Whale Tracker',
  description: 'Real-time alerts when large token holders move funds. Track whale wallets and get instant notifications via Telegram when they transfer tokens above your threshold.',
  keywords: 'web3, whale tracker, crypto alerts, blockchain monitoring, ethereum, defi',
  authors: [{ name: 'WalletAlerts' }],
  openGraph: {
    title: 'WalletAlerts - Web3 Whale Tracker',
    description: 'Track whale wallets and get real-time alerts when they move large amounts of tokens',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WalletAlerts - Web3 Whale Tracker',
    description: 'Real-time whale tracking and alerts for Web3',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}
