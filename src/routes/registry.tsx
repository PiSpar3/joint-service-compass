import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/site/SiteChrome";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/registry")({
  head: () => seo("Missing & Wanted Persons Registry", "Public registry of missing persons and wanted persons. Report sightings confidentially."),
  component: Registry,
});

function Registry() {
  return (
    <>
      <PageHero eyebrow="Public Services" title="Missing & Wanted Persons Registry">
        Have information? Submit it anonymously through the Confidential Tip Line.
      </PageHero>
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="border border-dashed border-border bg-card p-10 text-center">
          <p className="text-muted-foreground">There are no public notices at this time. Notices are published here once cleared by the Directorate of Media & Public Relations.</p>
          <Button asChild variant="alert" className="mt-6"><Link to="/tip-line">Report information</Link></Button>
        </div>
      </div>
    </>
  );
}
