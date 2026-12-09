import type { ReactNode } from "react";
import type { RouteId } from "@/lib/i18n/routes";
import EnglishNav from "./EnglishNav";

export default function EnglishFrame({ routeId, children }: { routeId: RouteId; children: ReactNode }) {
  return (
    <>
      <EnglishNav routeId={routeId} />
      <main id="main-content" className="flex-1">{children}</main>
    </>
  );
}
