import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/SiteChrome";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/recruitment/apply")({
  head: () => seo("Apply for Enlistment", "Apply for Enlistment — Civil Joint Task Service."),
  component: () => <PageHero eyebrow="CJTS" title="Apply for Enlistment">This section is being set up.</PageHero>,
});
