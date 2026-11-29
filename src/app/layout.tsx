import "./globals.css";
import type { Metadata } from "next";
import { AuthProvider } from "@/frontend/context/AuthContext";
import { PlantProvider } from "@/frontend/context/PlantContext";
import { ToastProvider } from "@/frontend/components/ui/Toast";
import { Sidebar } from "@/frontend/components/Sidebar";

export const metadata: Metadata = {
  title: "Opmaint CMMS - Industrial Permit to Work (PTW)",
  description: "Enterprise Safety Permit to Work module for industrial plants and CMMS workflows",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full overflow-hidden">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" href="/icon.png" />
        <link rel="apple-touch-icon" href="/icon.png" />
      </head>
      <body className="h-screen bg-slate-50/70 text-slate-900 antialiased font-sans selection:bg-amber-500 selection:text-slate-950 overflow-hidden flex">
        <AuthProvider>
          <PlantProvider>
            <ToastProvider>
              {/* Opmaint Industrial Sidebar Navigation - 100% Fixed, never scrolls with page */}
              <Sidebar />

              {/* Main Content Area - Independently scrollable */}
              <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto overflow-x-hidden">
                {children}
              </div>
            </ToastProvider>
          </PlantProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
