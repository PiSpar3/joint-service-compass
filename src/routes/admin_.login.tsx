import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/SiteChrome";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/admin_/login")({
  head: () => seo("High Command Portal Login", "High Command Portal Login — Civil Joint Task Service."),
  component: () => <PageHero eyebrow="CJTS" title="High Command Portal Login">This section is being set up.</PageHero>,
});
