import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Seven Green Shampoo Bar (120g Original) | DOOR BD Skincare",
  description:
    "DOOR BD Skincare & Cosmetics — অরিজিনাল 120g চায়না ইমপোর্ট Seven Green Herbal Shampoo Bar (বারকোড 6942929502958)। চুল পড়া, রুক্ষতা ও খুশকি নিয়ন্ত্রণে ১২টি ভেষজ উপাদানের প্রাকৃতিক যত্ন।",
  openGraph: {
    title: "Seven Green Shampoo Bar (120g Original) | DOOR BD Skincare",
    description:
      "চুল পড়া, রুক্ষতা আর খুশকি? আর নয়! অরিজিনাল 120g বারকোড ভেরিফাইড Seven Green Shampoo Bar — সারা দেশে Cash on Delivery।",
    images: ["./images/seven-shampoo-bar-styled.webp"],
    siteName: "DOOR BD Skincare and Cosmetics",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0D2116",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-[#C8A45D]/30 selection:text-[#16261C]">
        {children}
      </body>
    </html>
  );
}
