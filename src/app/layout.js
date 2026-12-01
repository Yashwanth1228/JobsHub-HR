import "./globals.css";
import Header from "@/components/layout/Header";
import WhatsAppWidget from "@/components/common/WhatsAppWidget";

export const metadata = {
  title: "JobsHub HR",
  metadataBase: new URL('https://jobshubhr.com'),
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-white focus:px-4 focus:py-3 focus:text-black focus:outline-2">Skip to content</a><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Organization', '@id': 'https://jobshubhr.com/#organization', name: 'JobsHub HR', url: 'https://jobshubhr.com/' }, { '@type': 'WebSite', '@id': 'https://jobshubhr.com/#website', url: 'https://jobshubhr.com/', name: 'JobsHub HR', publisher: { '@id': 'https://jobshubhr.com/#organization' } }] }).replace(/</g, '\\u003c') }} /><Header /><div id="main-content" tabIndex={-1}>{children}</div><WhatsAppWidget /></body>
    </html>
  );
}
