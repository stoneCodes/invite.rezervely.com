import CategoryLanding, { landingMetadata } from "@/components/CategoryLanding";

export const generateMetadata = () => landingMetadata("invitation-anniversaire");

export default function Page() {
  return <CategoryLanding id="invitation-anniversaire" />;
}
