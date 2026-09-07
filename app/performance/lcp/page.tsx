import { LabLayout } from "@/components/LabLayout";
import { Runner } from "./Runner";

export default async function Page({ searchParams }: {
  searchParams: Promise<{ image?: string }>;
}) {
  const includeImage = (await searchParams).image !== "off";
  return (
    <LabLayout id="performance-lcp">
      <Runner includeImage={includeImage} />
    </LabLayout>
  );
}
