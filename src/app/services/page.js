import ServicesPage from "@/components/services/ServicesPage";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "Recruitment Process Management Services | JobsHub HR",
  description: "Explore expert recruitment process management services with JobsHub HR – helping businesses hire the right talent faster.",
  alternates: { canonical: 'https://jobshubhr.com/services/' },
};

export default function Services() {
  return <><main><ServicesPage /></main><Footer /></>;
}
