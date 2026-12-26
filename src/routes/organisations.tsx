import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { AppLayout } from "@/components/app-layout";
import { studioArtwork, studioShareImage } from "@/lib/studio";

export const Route = createFileRoute("/organisations")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://thenoteyouneeded.today/organisations" }],
    meta: [
      { title: "For organisations | The Note You Needed Today" },
      {
        name: "description",
        content:
          "Recognition letters and signature films for the people whose contributions deserve to be remembered. Enquiries only, individually quoted.",
      },
      { property: "og:title", content: "For organisations | The Note You Needed Today" },
      {
        property: "og:description",
        content: "Recognise the person, not just the milestone.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://thenoteyouneeded.today/organisations" },
      { property: "og:image", content: studioShareImage },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: studioShareImage },
    ],
  }),
  component: OrganisationsPage,
});

function OrganisationsPage() {
  return (
    <AppLayout className="premium-page">
      <section className="org-page">
        <div>
          <p className="editorial-eyebrow">For organisations</p>
          <h1>Recognise the person, not just the milestone.</h1>
          <p>
            Personalised recognition letters and signature films for employees, volunteers, mentors,
            clients and colleagues.
          </p>
          <p>
            This is open for enquiries only. Each commission is scoped and quoted individually, and
            availability is confirmed after your request. No payment is collected here.
          </p>
          <a
            className="pm-btn pm-btn-primary"
            href="mailto:hello@thenoteyouneeded.today?subject=Organisation%20enquiry"
          >
            Discuss a commission <ArrowRight aria-hidden />
          </a>
          <p>
            Please keep private stories and personal details about the people you wish to recognise
            out of your first email.
          </p>
        </div>
        <img
          src={studioArtwork.stationery}
          alt="Signature parchment stationery with stitched details and the MAD maker seal"
          width={1024}
          height={1024}
          fetchPriority="high"
        />
      </section>
    </AppLayout>
  );
}
