import Hero from "@/components/home/Hero";
import HomeSections from "@/components/home/HomeSections";
import Footer from "@/components/layout/Footer";

export const metadata = { title: 'Top Recruitment Agency in Bangalore | JobsHub HR', description: 'JobsHub HR is one of the top recruitment agencies in Bangalore, providing trusted recruitment and manpower solutions today.', alternates: { canonical: 'https://jobshubhr.com/' } };

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <HomeSections />
      </main>
      <Footer />
    </>
  );
}
