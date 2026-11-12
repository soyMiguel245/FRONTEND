import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MiCAMPUS | Sistema de Matrículas",
  description: "Sistema de Matrículas del IESTP Pampas – Tayacaja",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
