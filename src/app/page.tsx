import type { Metadata } from "next";
import { LandingPage } from "@/components/marketing/landing-page";

export const metadata: Metadata = {
  title: "El sistema operativo digital de tu centro deportivo",
  description:
    "SportManager/PlayHub centraliza reservas, pagos, clientes, equipo e históricos de Excel en una plataforma para operar tu centro deportivo: pádel, tenis, fútbol, rugby, hockey, básquet, vóley, natación, funcional y más.",
  openGraph: {
    title: "SportManager/PlayHub · Tu centro, en juego",
    description: "Reservas, pagos y operación de tu centro deportivo desde un solo lugar.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SportManager/PlayHub · Tu centro, en juego",
    description: "El sistema operativo digital de tu centro deportivo.",
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "SportManager/PlayHub",
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Sports Facility Management",
      operatingSystem: "Web",
      inLanguage: "es-AR",
      url: "https://sportmanager-playhub.vercel.app",
      description:
        "Sistema operativo digital para complejos y centros deportivos: reservas online sin colisiones, pagos con Mercado Pago, CRM de jugadores, importación de históricos Excel y analítica en tiempo real.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "ARS",
        description: "Demo interactiva en vivo",
      },
      featureList: [
        "Reservas online en tiempo real con prevención de colisiones",
        "Calendario multi-cancha para pádel, tenis, fútbol y deportes indoor/outdoor",
        "Integración de señas y pagos con Mercado Pago",
        "Importación y validación de históricos desde Excel",
        "Dashboard de ocupación, ingresos y horarios pico",
      ],
    },
    {
      "@type": "SportsActivityLocation",
      name: "SportManager/PlayHub · Portal de Reservas",
      url: "https://sportmanager-playhub.vercel.app/reservar",
      sport: ["Pádel", "Tenis", "Fútbol", "Básquet", "Vóley", "Squash", "Hockey", "Funcional"],
      potentialAction: {
        "@type": "ReserveAction",
        target: "https://sportmanager-playhub.vercel.app/reservar",
        result: {
          "@type": "Reservation",
          name: "Reserva de cancha deportiva",
        },
      },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <LandingPage />
    </>
  );
}
