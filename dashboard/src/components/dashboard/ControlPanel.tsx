import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import { Input } from "@/components/ui/input";

import { Switch } from "@/components/ui/switch";

import { Separator } from "@/components/ui/separator";

export default function ControlPanel() {
  return (
    <div className="h-full rounded-2xl border bg-card p-4">

      <Tabs defaultValue="operations">

        <TabsList className="grid w-full grid-cols-3">

          <TabsTrigger value="operations">
            Operations
          </TabsTrigger>

          <TabsTrigger value="conflicts">
            Conflicts
          </TabsTrigger>

          <TabsTrigger value="settings">
            Settings
          </TabsTrigger>

        </TabsList>

        <TabsContent value="operations" className="space-y-5 mt-5">

          <div>
            <h3 className="font-medium mb-2">
              Search Train
            </h3>

            <Input placeholder="Train ID..." />
          </div>

          <Separator />

          <div>
            <h3 className="font-medium mb-2">
              Simulation Controls
            </h3>

            <div className="space-y-3 text-sm">

              <div className="flex justify-between">
                <span>Live Updates</span>
                <Switch />
              </div>

              <div className="flex justify-between">
                <span>Auto Refresh</span>
                <Switch />
              </div>

            </div>
          </div>

        </TabsContent>

        <TabsContent value="conflicts">

          <div className="mt-4 text-sm text-muted-foreground">
            No conflicts detected.
          </div>

        </TabsContent>

        <TabsContent value="settings">

          <div className="mt-4 text-sm text-muted-foreground">
            Junction configuration controls.
          </div>

        </TabsContent>

      </Tabs>
    </div>
  );
}
