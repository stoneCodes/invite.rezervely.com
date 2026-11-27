import CategoryLanding, { landingMetadata } from "@/components/CategoryLanding";

export const generateMetadata = () => landingMetadata("mariage-coutumier");

export default function Page() {
  return <CategoryLanding id="mariage-coutumier" />;
}
