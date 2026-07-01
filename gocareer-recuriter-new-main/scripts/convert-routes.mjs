import fs from "node:fs";
import path from "node:path";

const routesDir = "src/routes";
const pagesDir = "src/pages";

const map = {
  "index.tsx": { dest: "Dashboard.jsx", exportFn: "Dashboard" },
  "jobs.tsx": { dest: "Jobs.jsx", exportFn: "JobsPage" },
  "offers.tsx": { dest: "Offers.jsx", exportFn: "OffersPage" },
  "messages.tsx": { dest: "Messages.jsx", exportFn: "MessagesPage" },
  "schedule.tsx": { dest: "Schedule.jsx", exportFn: "SchedulePage" },
  "settings.tsx": { dest: "Settings.jsx", exportFn: "SettingsPage" },
  "support.tsx": { dest: "Support.jsx", exportFn: "SupportPage" },
};

fs.mkdirSync(pagesDir, { recursive: true });

for (const [src, { dest, exportFn }] of Object.entries(map)) {
  let c = fs.readFileSync(path.join(routesDir, src), "utf8");
  c = c.replace(/import \{ createFileRoute \} from "@tanstack\/react-router";\r?\n?/g, "");
  c = c.replace(/export const Route = createFileRoute\([\s\S]*?\);\r?\n?/g, "");
  c = c.replace(/: Record<string, string>/g, "");
  c = c.replace(/: \{ dot: string; name: string; count: string \}/g, "");
  c = c.replace(/: \{ children: React\.ReactNode \}/g, "");
  c = c.replace(
    new RegExp(`function ${exportFn}\\(\\)`),
    `export default function ${exportFn}()`,
  );
  fs.writeFileSync(path.join(pagesDir, dest), c);
  console.log("wrote", dest);
}
