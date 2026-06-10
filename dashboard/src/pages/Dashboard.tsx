import TopBar from "@/components/dashboard/TopBar";

import JunctionCanvasPlaceholder from "@/components/dashboard/JunctionCanvasPlaceholder";

import ControlPanel from "@/components/dashboard/ControlPanel";

export default function Dashboard() {
  return (
    <div className="h-screen bg-background">

      <TopBar />

      <main className="h-[calc(100vh-64px)] p-4">

        <div className="grid h-full gap-4 lg:grid-cols-[1fr_360px]">

          <section className="h-full">
            <JunctionCanvasPlaceholder />
          </section>

          <aside className="h-full">
            <ControlPanel />
          </aside>

        </div>

      </main>

    </div>
  );
}