import type { Metadata } from "next"
import "./globals.css"
import AntdProvider from "../components/AntdProvider"

export const metadata: Metadata = {
  title: "Visit CRM - Mudrabase",
  description: "Visit Enquiry Management System",
  icons: { icon: '/favicon.svg' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="theme-color" content="#6366f1" />
      </head>
      <body>
        <AntdProvider>{children}</AntdProvider>
      </body>
    </html>
  )
}
