import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/SiteChrome";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/recruitment/status")({
  head: () => seo("Application Status Check", "Application Status Check — Civil Joint Task Service."),
  component: () => <PageHero eyebrow="CJTS" title="Application Status Check">This section is being set up.</PageHero>,
});
