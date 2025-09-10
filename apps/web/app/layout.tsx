import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Image from "next/image";
import {
  ClerkProvider,
} from "@clerk/nextjs";
import { ClerkLoaded, ClerkLoading} from '@clerk/nextjs'
const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "CollabBoard",
  description: "Collobarate Together",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        elements: {
          footer: {
            ".cl-internal-1dauvpw": {
              display: "none"
            }
          }
        },
      }}
    >
      <html lang='en' suppressHydrationWarning>
        <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <ClerkLoading>
        <div className ="flex justify-center items-center h-screen">
          <Image
            src="/logo.png"
            alt="logo"
            width={280}
            height={280}
            className="w-[180px] md:w-[240px] duration-700 animate-pulse mx-auto my-auto"
          />
        </div>
      </ClerkLoading>
      <ClerkLoaded>
        {children}
      </ClerkLoaded>  
        </body>
      </html>
    </ClerkProvider>
  );
}
