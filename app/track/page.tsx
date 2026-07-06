import { Suspense } from "react";
import { TrackingConsole } from "@/components/tracking-console";

export const metadata = {
  title: "Track Order | AutoCare Store"
};

export default function TrackPage() {
  return (
    <Suspense fallback={null}>
      <TrackingConsole />
    </Suspense>
  );
}
