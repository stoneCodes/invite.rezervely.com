import CategoryLanding, { landingMetadata } from "@/components/CategoryLanding";

export const generateMetadata = () => landingMetadata("invitation-baby-shower");

export default function Page() {
  return <CategoryLanding id="invitation-baby-shower" />;
}
