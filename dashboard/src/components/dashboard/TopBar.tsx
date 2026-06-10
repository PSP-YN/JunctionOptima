import { Badge } from "@/components/ui/badge";

export default function TopBar() {
  return (
    <header className="flex h-16 items-center justify-between border-b px-6">
      <div>
        <h1 className="text-xl font-bold">Junction Optima</h1>

        <p className="text-xs text-muted-foreground">
          Railway Junction Digital Twin
        </p>
      </div>

      <Badge variant="secondary">MVP Dashboard</Badge>
    </header>
  );
}
