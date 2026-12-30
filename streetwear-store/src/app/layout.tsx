import "./globals.css";
import { Anton, JetBrains_Mono } from "next/font/google";
import { BagProvider } from "@/store/bag-context";
import { CatalogProvider } from "@/store/catalog-context";
import { WishlistProvider } from "@/store/wishlist-context";

const display = Anton({ weight: "400", subsets: ["latin"], variable: "--display" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--mono" });
export const metadata = { title: "StreetX — Drop N°04" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body><CatalogProvider><WishlistProvider><BagProvider>{children}</BagProvider></WishlistProvider></CatalogProvider></body>
    </html>
  );
}
