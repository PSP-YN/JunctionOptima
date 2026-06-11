import { LayoutDashboard } from "lucide-react"

export function App() {
  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Sidebar/Navigation */}
      <aside className="w-16 border-r flex flex-col items-center py-6 gap-8 bg-card">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground">
          <LayoutDashboard size={24} />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex flex-1 overflow-hidden">
        {/* Map Section (>60% width) */}
        <section className="flex-[0.65] relative bg-muted border-r overflow-hidden">
          {/* Empty Map Section */}
        </section>

        {/* Dashboard Content Section */}
        <section className="flex-[0.35] flex flex-col bg-card overflow-hidden">
          {/* Header */}
          <header className="h-16 border-b flex items-center px-6 shrink-0">
            <h2 className="text-lg font-semibold tracking-tight">Dashboard</h2>
          </header>

          {/* Empty Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Empty dashboard content */}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
