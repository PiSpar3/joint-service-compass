import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/SiteChrome";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/recruitment")({
  head: () => seo("Recruitment & Enlistment Portal", "Recruitment & Enlistment Portal — Civil Joint Task Service."),
  component: () => <PageHero eyebrow="CJTS" title="Recruitment & Enlistment Portal">This section is being set up.</PageHero>,
});
