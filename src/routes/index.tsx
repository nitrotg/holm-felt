import { createFileRoute } from "@tanstack/react-router";
import { FeltApp } from "@/components/felt/shell";
import { FeltProvider } from "@/lib/felt/store";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <FeltProvider>
      <FeltApp />
    </FeltProvider>
  );
}
