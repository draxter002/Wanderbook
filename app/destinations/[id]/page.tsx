import { DestinationPage } from "@/components/DestinationPage";

export default function DynamicDestinationPage({
  params,
}: {
  params: { id: string };
}) {
  return <DestinationPage destinationId={params.id} />;
}

