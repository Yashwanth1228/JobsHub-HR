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
      <body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Organization', '@id': 'https://jobshubhr.com/#organization', name: 'JobsHub HR', url: 'https://jobshubhr.com/' }, { '@type': 'WebSite', '@id': 'https://jobshubhr.com/#website', url: 'https://jobshubhr.com/', name: 'JobsHub HR', publisher: { '@id': 'https://jobshubhr.com/#organization' } }] }).replace(/</g, '\\u003c') }} /><Header />{children}<WhatsAppWidget /></body>
    </html>
  );
}
