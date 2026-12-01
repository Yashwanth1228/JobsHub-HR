import AboutPage from "@/components/about/AboutPage";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "About Us | Top Recruitment Agency in Bangalore - JobsHub HR",
  description: "Learn more about JobsHub HR, a top recruitment agency in Bangalore connecting skilled talent with top employers through hiring solutions.",
  alternates: { canonical: 'https://jobshubhr.com/about-us/' },
};

export default function AboutUs() {
  return <><main><AboutPage /></main><Footer /></>;
}
