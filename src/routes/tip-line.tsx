import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/SiteChrome";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/tip-line")({
  head: () => seo("Confidential Intelligence Dispatch", "Confidential Intelligence Dispatch — Civil Joint Task Service."),
  component: () => <PageHero eyebrow="CJTS" title="Confidential Intelligence Dispatch">This section is being set up.</PageHero>,
});
