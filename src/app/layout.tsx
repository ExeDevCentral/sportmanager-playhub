import type { Metadata } from "next";
import { Geist, Geist_Mono, Oswald } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { NoiseOverlay } from "@/components/fx";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sportmanager-playhub.vercel.app"),
  applicationName: "SportManager/PlayHub",
  title: {
    default: "SportManager/PlayHub · Gestión de centros deportivos",
    template: "%s · SportManager/PlayHub",
  },
  description:
    "Reservas online, pagos, calendario multi-espacio, CRM, históricos de Excel y analítica para tu centro deportivo: pádel, tenis, tenis de mesa, squash, fútbol, rugby, hockey, básquet, vóley, handball, natación, kayak, remo, atletismo, running, golf, funcional y más.",
  keywords: [
    "gestión de centros deportivos",
    "reservas de canchas online",
    "software para complejos deportivos",
    "reservas pádel fútbol tenis",
    "sistema de turnos deportivos",
    "SportManager PlayHub",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: "https://sportmanager-playhub.vercel.app",
    siteName: "SportManager/PlayHub",
    title: "SportManager/PlayHub · Gestión de centros deportivos",
    description:
      "Reservas online, pagos, calendario multi-espacio, CRM y analítica en tiempo real para tu centro deportivo.",
  },
  twitter: {
    card: "summary_large_image",
    title: "SportManager/PlayHub · Gestión de centros deportivos",
    description:
      "Reservas online, pagos, calendario multi-espacio, CRM y analítica en tiempo real para tu centro deportivo.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${oswald.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NoiseOverlay />
        <a href="#main-content" className="skip-to-content">
          Saltar al contenido principal
        </a>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
