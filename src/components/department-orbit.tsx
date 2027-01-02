"use client";

import Link from "next/link";
import { useState } from "react";
import {
  applicationDepartmentIds,
  applicationDepartments,
  type ApplicationDepartmentId,
} from "@/lib/content-types";

const teamDepartments = applicationDepartmentIds.filter(
  (id): id is Exclude<ApplicationDepartmentId, "DELEGE"> => id !== "DELEGE",
);

const departmentShortLabels: Record<
  Exclude<ApplicationDepartmentId, "DELEGE">,
  string
> = {
  PR: "PR",
  SAHA: "SAHA",
  PRESS: "PRESS",
  IT: "IT",
  FINANS: "FİNANS",
  IK: "İK",
};

const departmentFocusLines: Record<
  Exclude<ApplicationDepartmentId, "DELEGE">,
  string[]
> = {
  PR: ["Sosyal medya iletişimi & kampanya kurgusu", "Katılımcı ve marka etkileşimi", "Duyuru dili ve topluluk yönetimi"],
  SAHA: ["Salon, fuaye ve karşılama operasyonu", "Akış koordinasyonu ve misafir yönlendirme", "Kriz anlarında hızlı çözüm"],
  PRESS: ["Basın bülteni, röportaj ve medya takibi", "Fotoğraf, video ve içerik dokümantasyonu", "Etkinlik hikâyesinin arşivi"],
  IT: ["Web altyapısı, QR giriş ve teknik destek", "Marka kimliği, rozet ve görsel tasarım", "Sahne ve dijital sistem koordinasyonu"],
  FINANS: ["Sponsorluk dosyası ve kurum görüşmeleri", "Bütçe planlama ve kaynak takibi", "Marka iş birliklerinin sürdürülebilirliği"],
  IK: ["Ekip iletişimi ve başvuru değerlendirme", "Uyum, motivasyon ve görev dağılımı", "Etkinlik öncesi takım kültürü"],
};

export function DepartmentOrbit() {
  const [activeIndex, setActiveIndex] = useState(0);
  const count = teamDepartments.length;
  const activeId = teamDepartments[activeIndex];
  const activeDept = applicationDepartments[activeId];
  const angleStep = 360 / count;
  const rotation = -activeIndex * angleStep;

  function step(delta: number) {
    setActiveIndex((prev) => (prev + delta + count) % count);
  }

  return (
    <div className="dept-orbit-layout">
      <div className="dept-orbit-visual">
        <div className="dept-orbit-halftone" aria-hidden="true" />
        <div className="dept-orbit-stage">
          <div className="dept-orbit-ring-track" aria-hidden="true" />
          <div
            className="dept-orbit-ring"
            style={{ transform: `rotate(${rotation}deg)` }}
            role="tablist"
            aria-label="MediaNext departmanları"
          >
            {teamDepartments.map((id, index) => {
              const angle = index * angleStep - 90;
              const isSelected = index === activeIndex;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={isSelected ? "dept-orbit-node is-active" : "dept-orbit-node"}
                  style={{
                    transform: `rotate(${angle}deg) translate(var(--orbit-radius)) rotate(${-(angle + rotation)}deg)`,
                  }}
                  onClick={() => setActiveIndex(index)}
                >
                  <span>{departmentShortLabels[id]}</span>
                </button>
              );
            })}
          </div>
          <div className="dept-orbit-center">
            <span className="dept-orbit-center-index">
              {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <strong>{departmentShortLabels[activeId]}</strong>
            <small>{activeDept.name}</small>
          </div>
        </div>
        <div className="dept-orbit-controls">
          <button
            type="button"
            className="carousel-button"
            aria-label="Önceki departman"
            onClick={() => step(-1)}
          >
            ←
          </button>
          <span className="dept-orbit-counter">
            {String(activeIndex + 1).padStart(2, "0")} — {String(count).padStart(2, "0")}
          </span>
          <button
            type="button"
            className="carousel-button"
            aria-label="Sonraki departman"
            onClick={() => step(1)}
          >
            →
          </button>
        </div>
      </div>

      <div className="dept-orbit-mobile-tabs" role="tablist" aria-label="Departman seç">
        {teamDepartments.map((id, index) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            className={index === activeIndex ? "dept-pill is-active" : "dept-pill"}
            onClick={() => setActiveIndex(index)}
          >
            {departmentShortLabels[id]}
          </button>
        ))}
      </div>

      <div className="dept-orbit-detail" key={activeId}>
        <p className="eyebrow">DEPARTMAN · {activeId}</p>
        <h3>{activeDept.name}</h3>
        <p className="dept-orbit-desc">{activeDept.description}</p>
        <ul className="dept-orbit-list">
          {departmentFocusLines[activeId].map((line, i) => (
            <li key={line}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <strong>{line}</strong>
            </li>
          ))}
        </ul>
        <div className="dept-orbit-actions">
          <Link className="button button-dark" href={`/basvuru?departman=${activeId}`}>
            Bu ekibe başvur <span aria-hidden="true">↗</span>
          </Link>
          <Link className="underlined-link" href={`/ekipler/${activeId.toLowerCase()}`}>
            Detayları gör <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
