import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  icons: { icon: "/images/escudo-iestp-uiux.png" },
  title: "MiCAMPUS | Sistema de Gestión Académica",
  description: "Sistema de Gestión Académica del IESTP Pampas – Tayacaja",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
