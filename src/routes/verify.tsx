import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/SiteChrome";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/verify")({
  head: () => seo("Personnel Verification Portal", "Personnel Verification Portal — Civil Joint Task Service."),
  component: () => <PageHero eyebrow="CJTS" title="Personnel Verification Portal">This section is being set up.</PageHero>,
});
