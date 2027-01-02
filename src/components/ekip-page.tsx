"use client";

import Link from "next/link";
import { PersonCarousel, CarouselControls } from "@/components/people-carousel";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

export default function EkipPage() {
  const { site } = usePublicSiteData();
  const [setPageRef, pageVisible] = useScrollReveal(0.1, "slide-up");

  return (
    <>
      <SiteHeader />

      <main>
        <section
          ref={setPageRef}
          className={`people section-wrap page-hero ${pageVisible ? 'is-visible' : ''} reveal`}
          aria-labelledby="team-title"
        >
          <div className="section-label">
            <span>EKİBİMİZ</span>
            <span>MEDIANEXT’İ HAYATA GEÇİRENLER</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">BİRLİKTE ÜRETENLER</p>
              <h1 id="team-title">
                Ekibimiz<span>.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              MediaNext’i hayata geçiren ekibin bir parçası olmak için{" "}
              <Link href="/basvuru">başvuru sayfamızı</Link> inceleyebilirsin.
            </p>
          </div>
          {site.team.length > 0 && (
            <div className="page-controls">
              <CarouselControls target="team-track-page" />
            </div>
          )}
          <PersonCarousel
            id="team-track-page"
            people={site.team}
            kind="team"
          />
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
