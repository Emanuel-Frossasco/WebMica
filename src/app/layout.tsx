import type { Metadata } from "next";
import "./globals.css";
import ClientLayout from "@/components/ClientLayout";

export const metadata: Metadata = {
  title: "MIKA — Artes en Velas y Yeso | Creaciones Artesanales",
  description:
    "Descubrí las creaciones artesanales de MIKA. Velas decorativas, figuras en yeso y piezas únicas hechas a mano para transformar tu hogar con calidez y elegancia.",
  keywords: ["velas artesanales", "yeso", "decoración", "handmade", "MIKA", "Buenos Aires"],
  openGraph: {
    title: "MIKA — Artes en Velas y Yeso",
    description: "Creaciones artesanales únicas en cera y yeso.",
    type: "website",
    locale: "es_AR",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
