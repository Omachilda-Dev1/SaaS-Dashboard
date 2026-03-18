import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Import our completely isolated global context providers
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";

// Import our newly created shell components
import Sidebar from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";

// We load Inter (Google Fonts) on the server to prevent typography flashes
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SaaS Admin Dashboard",
  description: "Stripe-inspired SaaS Admin Analytics Dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning is critical here because our ThemeProvider script modifies <html> classes asynchronously
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen bg-background text-foreground flex`}>
        {/* We literally wrap the ENTIRE Application inside the Context Buckets. */}
        <ThemeProvider>
          <AuthProvider>
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0">
              <Navbar />
              {/* `children` represents the actual page content (like /dashboard or /users) */}
              <main className="flex-1 overflow-x-hidden p-6 overflow-y-auto">
                {children}
              </main>
            </div>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
