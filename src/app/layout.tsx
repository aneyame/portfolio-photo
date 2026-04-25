import type { Metadata } from "next";
import { Inter, Crimson_Text } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: '--font-inter' });
const crimson = Crimson_Text({ subsets: ["latin"], weight: ["400", "600", "700"], style: ["normal", "italic"], variable: '--font-crimson' });

export const metadata: Metadata = {
  title: "Portfolio Photographique",
  description: "Un regard capturant l'instant. Portfolio photographique minimaliste.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={`${inter.variable} ${crimson.variable}`}>
        {children}
      </body>
    </html>
  );
}
