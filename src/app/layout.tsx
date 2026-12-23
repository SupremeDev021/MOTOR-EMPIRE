import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./experience.css";
import PWA from "@/components/PWA";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://example.invalid",
  ),
  title: "Motor Empire • Construa seu império",
  description:
    "Compre barato. Negocie. Venda caro. Um simulador automotivo original da Supreme Tech.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "Motor Empire",
    description: "Seu próximo grande negócio começa aqui.",
    locale: "pt_BR",
    type: "website",
    images: ["/og.png"],
  },
};
export const viewport: Viewport = {
  themeColor: "#0e141f",
  width: "device-width",
  initialScale: 1,
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body>
        {children}
        <PWA />
      </body>
    </html>
  );
}
