import Hero from "@/components/home/Hero";
import ServicesOverview from "@/components/home/ServicesOverview";
import ServiceAreasStrip from "@/components/home/ServiceAreasStrip";
import GoogleReview from "@/components/home/GoogleReview";
import ContactStrip from "@/components/home/ContactStrip";
import OpeningHours from "@/components/common/OpeningHours";

export default function HomePage() {
  return (
    <div>
      <Hero />
      <ServicesOverview />
      <ServiceAreasStrip />
      <GoogleReview />
      <OpeningHours />
      <ContactStrip />
    </div>
  );
}
