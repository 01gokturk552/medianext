"use client";

import Link from "next/link";
import { PersonCarousel, CarouselControls } from "@/components/people-carousel";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";

export default function EkipPage() {
  const { site } = usePublicSiteData();

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="people section-wrap page-hero"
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
              ELİS ÇALIŞTAY’i hayata geçiren ekibin bir parçası olmak için{" "}
              <Link href="/basvuru">başvuru sayfamızı</Link> inceleyebilirsin.
            </p>
          </div>
          <div className="page-controls">
            <CarouselControls target="team-track-page" />
          </div>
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
