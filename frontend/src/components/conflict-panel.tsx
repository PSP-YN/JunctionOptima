import { AlertCircle, AlertTriangle, Info } from "lucide-react"
import { Badge } from "@/components/ui/badge"

const CONFLICTS = [
  { id: 1, type: "Platform Collision", severity: "CRITICAL", trains: ["1234", "5678"], resource: "Platform 2", countdown: "02:14" },
  { id: 2, type: "Headway Violation", severity: "HIGH", trains: ["9012", "3456"], resource: "Block A4", countdown: "05:42" },
  { id: 3, type: "Platform Overflow", severity: "MEDIUM", trains: ["7890"], resource: "Platform 4", countdown: "12:00" },
]

export function ConflictPanel() {
  return (
    <div className="flex flex-col h-full bg-card/50 backdrop-blur-xl border rounded-xl overflow-hidden shadow-2xl">
      <div className="px-4 py-3 border-b bg-muted/20 flex items-center justify-between">
        <h3 className="font-semibold text-sm tracking-tight flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-destructive" />
          Active Conflicts
        </h3>
        <Badge variant="destructive" className="animate-pulse">{CONFLICTS.length}</Badge>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {CONFLICTS.map((conflict) => (
          <div key={conflict.id} className="p-3 rounded-lg border bg-background/50 hover:bg-muted/50 transition-colors group">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                {conflict.severity === 'CRITICAL' ? <AlertCircle className="w-4 h-4 text-destructive" /> : 
                 conflict.severity === 'HIGH' ? <AlertTriangle className="w-4 h-4 text-orange-500" /> :
                 <Info className="w-4 h-4 text-blue-500" />}
                <span className="font-medium text-sm">{conflict.type}</span>
              </div>
              <span className="text-xs font-mono font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded">T-{conflict.countdown}</span>
            </div>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>Trains: <span className="font-medium text-foreground">{conflict.trains.join(", ")}</span></p>
              <p>Resource: <span className="font-medium text-foreground">{conflict.resource}</span></p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
