import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { HotelProvider } from "@/context/HotelContext";
import { UIProvider } from "@/context/UIContext";
import { ToastProvider } from "@/components/ui/Toast";
import Shell from "@/components/layout/Shell";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Innflow — Hotel operations platform",
  description: "Front desk, reservations, housekeeping, rates and billing for independent hotels, in one place.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before paint to avoid a flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("innflow-theme")||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.add(d?"dark":"light")}catch(e){}`,
          }}
        />
      </head>
      <body className={`${inter.className} min-h-screen text-[14px]`}>
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              <HotelProvider>
                <UIProvider>
                  <Shell>{children}</Shell>
                </UIProvider>
              </HotelProvider>
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
