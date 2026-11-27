import CategoryLanding, { landingMetadata } from "@/components/CategoryLanding";

export const generateMetadata = () => landingMetadata("faire-part-mariage");

export default function Page() {
  return <CategoryLanding id="faire-part-mariage" />;
}
