import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";

export function FormCard({ children }: { children: ReactNode }) {
  return (
    <Card className="shadow-sm">
      <CardContent className="pt-(--card-spacing)">{children}</CardContent>
    </Card>
  );
}
