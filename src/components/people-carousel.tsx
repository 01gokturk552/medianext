"use client";

import type { PublicSiteData } from "@/lib/content-types";

export function scrollCarousel(id: string, direction: number) {
  const track = document.getElementById(id);
  if (!track) return;
  const card = track.firstElementChild;
  const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
  const distance = card
    ? card.getBoundingClientRect().width + gap
    : track.clientWidth * 0.8;
  track.scrollBy({ left: direction * distance, behavior: "smooth" });
}

export function CarouselControls({ target }: { target: string }) {
  return (
    <div className="carousel-controls">
      <button
        type="button"
        className="carousel-button"
        aria-label="Öncekiler"
        onClick={() => scrollCarousel(target, -1)}
      >
        ←
      </button>
      <button
        type="button"
        className="carousel-button"
        aria-label="Sonrakiler"
        onClick={() => scrollCarousel(target, 1)}
      >
        →
      </button>
    </div>
  );
}

export function PersonCarousel({
  id,
  people,
  kind,
}: {
  id: string;
  people: PublicSiteData["team"];
  kind: "team" | "speaker";
}) {
  if (people.length === 0) {
    return (
      <p className="carousel-note">
        {kind === "team" ? "Ekip üyeleri" : "Konuşmacılar"} yönetim
        panelinden eklendikçe burada yer alacak.
      </p>
    );
  }

  return (
    <div className="carousel-viewport">
      <div
        className="carousel-track"
        id={id}
        tabIndex={0}
        aria-label={
          kind === "team"
            ? "MediaNext ekip üyeleri"
            : "MediaNext konuşmacıları"
        }
      >
        {people.map((person, index) => (
          <article className="person-card" key={person.id}>
            <div
              className={`person-placeholder ${kind === "speaker" && index % 2 === 0 ? "placeholder-gray" : index % 2 === 0 ? "placeholder-red" : "placeholder-dark"}`}
            >
              {person.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={person.imageUrl} alt={person.name} />
              ) : (
                <span>{person.name.slice(0, 1).toUpperCase()}</span>
              )}
              <i>{String(index + 1).padStart(2, "0")}</i>
            </div>
            <div className="person-meta">
              <h3>{person.name}</h3>
              <span>{person.title}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
