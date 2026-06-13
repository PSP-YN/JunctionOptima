import { Sparkles, Check} from "lucide-react"
import { Button } from "@/components/ui/button"

const RECOMMENDATIONS = [
  { 
    id: 1, 
    action: "Hold Train 1234 at Signal B4 for 3 mins to allow 5678 to clear Platform 2.", 
    savings: "5.3 mins", 
    confidence: "94%" 
  }
]

export function RecommendationCard() {
  return (
    <div className="flex flex-col h-full bg-primary/5 backdrop-blur-xl border border-primary/20 rounded-xl overflow-hidden relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-50" />
      <div className="px-4 py-3 border-b border-primary/10 bg-primary/5 flex items-center justify-between relative z-10">
        <h3 className="font-semibold text-sm tracking-tight flex items-center gap-2 text-primary">
          <Sparkles className="w-4 h-4" />
          Top Recommendation
        </h3>
        <span className="text-xs font-medium text-primary/80 bg-primary/10 px-2 py-0.5 rounded-full">
          Conf: {RECOMMENDATIONS[0].confidence}
        </span>
      </div>
      <div className="p-4 relative z-10 flex flex-col justify-between flex-1 gap-4">
        <p className="text-sm font-medium leading-relaxed">
          {RECOMMENDATIONS[0].action}
        </p>
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-primary/10">
          <div className="text-xs">
            <span className="text-muted-foreground block">Delay Savings</span>
            <span className="font-semibold text-green-500">{RECOMMENDATIONS[0].savings}</span>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="h-8 px-3 text-xs border-primary/20 hover:bg-primary/10">
              Why?
            </Button>
            <Button size="sm" className="h-8 px-4 text-xs shadow-lg shadow-primary/20 transition-all hover:scale-105">
              <Check className="w-3 h-3 mr-1" />
              Apply
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
