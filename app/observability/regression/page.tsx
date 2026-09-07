import { LabLayout } from "@/components/LabLayout";
import { Runner } from "./Runner";
import { parseVersion } from "@/lib/observability/regression";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ version?: string | string[] }>;
}) {
  const version = parseVersion((await searchParams).version);
  return (
    <LabLayout id="observability-regression">
      <Runner version={version} />
    </LabLayout>
  );
}
