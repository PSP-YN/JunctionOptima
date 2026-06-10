import { Map } from "lucide-react";

export default function JunctionCanvasPlaceholder() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border bg-muted/20">
      <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
        <Map className="mb-4 h-10 w-10" />

        <h2 className="text-xl font-semibold">
          Junction Visualization Layer
        </h2>

        <p className="mt-2 text-sm">
          Konva.js Railway Digital Twin Canvas
        </p>
      </div>
    </div>
  );
}
