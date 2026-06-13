import { Activity, Clock, ShieldAlert, TrendingDown } from "lucide-react"

export function KPIDashboard() {
  return (
    <div className="grid grid-cols-4 gap-4 w-full h-full">
      <div className="bg-card/50 backdrop-blur-md border rounded-xl p-4 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Avg Delay</span>
          <Clock className="w-4 h-4 text-orange-500" />
        </div>
        <div>
          <span className="text-2xl font-bold">4.2</span>
          <span className="text-xs text-muted-foreground ml-1">mins</span>
          <p className="text-xs text-green-500 flex items-center mt-1">
            <TrendingDown className="w-3 h-3 mr-1" /> -12% vs avg
          </p>
        </div>
      </div>

      <div className="bg-card/50 backdrop-blur-md border rounded-xl p-4 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Platform Util</span>
          <Activity className="w-4 h-4 text-blue-500" />
        </div>
        <div>
          <span className="text-2xl font-bold">68</span>
          <span className="text-xs text-muted-foreground ml-1">%</span>
          <div className="w-full bg-muted rounded-full h-1.5 mt-2 overflow-hidden">
            <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: '68%' }} />
          </div>
        </div>
      </div>

      <div className="bg-card/50 backdrop-blur-md border rounded-xl p-4 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Active Conflicts</span>
          <ShieldAlert className="w-4 h-4 text-destructive" />
        </div>
        <div>
          <span className="text-2xl font-bold">3</span>
          <p className="text-xs text-destructive flex items-center mt-1">
            Requires action
          </p>
        </div>
      </div>

      <div className="bg-card/50 backdrop-blur-md border rounded-xl p-4 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Clearance</span>
          <Activity className="w-4 h-4 text-green-500" />
        </div>
        <div>
          <span className="text-2xl font-bold">94</span>
          <span className="text-xs text-muted-foreground ml-1">t/day</span>
          <p className="text-xs text-muted-foreground flex items-center mt-1">
            Normal throughput
          </p>
        </div>
      </div>
    </div>
  )
}
