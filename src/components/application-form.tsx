"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  applicationDepartments,
  applicationDepartmentIds,
  type ApplicationDepartmentId,
  type PublicSiteData,
} from "@/lib/content-types";

type ApplicationForm = {
  fullName: string;
  email: string;
  schoolOrWorkplace: string;
  department: ApplicationDepartmentId;
  departmentAnswers: Record<string, string>;
  motivation: string;
  privacyAccepted: boolean;
  website: string;
};

const emptyApplication = (department: ApplicationDepartmentId): ApplicationForm => ({
  fullName: "",
  email: "",
  schoolOrWorkplace: "",
  department,
  departmentAnswers: {},
  motivation: "",
  privacyAccepted: false,
  website: "",
});

export function formatDeadline(value: string) {
  if (!value) return "Yakında açıklanacak";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Yakında açıklanacak";
  return date.toLocaleString("tr-TR", {
    dateStyle: "long",
    timeStyle: "short",
  });
}

export function DepartmentPicker({
  closedDepartments = [],
}: {
  closedDepartments?: string[];
}) {
  const closedSet = new Set(closedDepartments);
  return (
    <div className="department-grid">
      {applicationDepartmentIds
        .filter(
          (departmentId) =>
            departmentId !== "DELEGE" && !closedSet.has(departmentId),
        )
        .map((departmentId) => {
          const department = applicationDepartments[departmentId];
          return (
            <Link
              className="department-card"
              href={`/basvuru/${departmentId}`}
              key={departmentId}
            >
              <span className="department-code">{departmentId}</span>
              <span className="department-option-copy">
                <strong>{department.name}</strong>
                <small>{department.description}</small>
              </span>
              <span className="department-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          );
        })}
    </div>
  );
}

export function ApplicationForm({
  site,
  siteError,
  department: initialDepartment,
}: {
  site: PublicSiteData;
  siteError: string;
  department: ApplicationDepartmentId;
}) {
  const [application, setApplication] = useState<ApplicationForm>(() =>
    emptyApplication(initialDepartment),
  );
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const canSubmitApplication =
    !siteError &&
    site.settings.applicationOpen &&
    Boolean(site.settings.applicationPolicyUrl);
  const selectedDepartment = applicationDepartments[application.department];

  function updateApplication(
    field:
      | "fullName"
      | "email"
      | "schoolOrWorkplace"
      | "motivation"
      | "website",
    value: string,
  ) {
    setApplication((current) => ({ ...current, [field]: value }));
  }

  function updatePrivacyAccepted(value: boolean) {
    setApplication((current) => ({ ...current, privacyAccepted: value }));
  }

  function updateDepartmentAnswer(field: string, value: string) {
    setApplication((current) => ({
      ...current,
      departmentAnswers: {
        ...current.departmentAnswers,
        [field]: value,
      },
    }));
  }

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setApplicationError("");
    setApplicationMessage("");

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(application),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Başvuru gönderilemedi.";
        throw new Error(message);
      }

      const trackingCode =
        typeof result === "object" &&
        result !== null &&
        "trackingCode" in result &&
        typeof result.trackingCode === "string"
          ? result.trackingCode
          : "";
      setApplication(emptyApplication(initialDepartment));
      setApplicationMessage(
        trackingCode
          ? `Başvurun alındı. Takip kodun: ${trackingCode} — /basvuru/takip sayfasından durumunu kontrol edebilirsin.`
          : "Başvurun alındı. İlgin için teşekkür ederiz.",
      );
    } catch (error) {
      setApplicationError(
        error instanceof Error ? error.message : "Başvuru gönderilemedi.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="team-application-form" onSubmit={submitApplication}>
      <label>
        Ad soyad
        <input
          autoComplete="name"
          required
          minLength={2}
          maxLength={120}
          value={application.fullName}
          onChange={(event) => updateApplication("fullName", event.target.value)}
        />
      </label>
      <label>
        E-posta
        <input
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          value={application.email}
          onChange={(event) => updateApplication("email", event.target.value)}
        />
      </label>
      <label className="form-wide">
        Hangi okulda okuyorsunuz? (Kısaltma kullanmayınız)
        <input
          required
          minLength={2}
          maxLength={160}
          value={application.schoolOrWorkplace}
          onChange={(event) =>
            updateApplication("schoolOrWorkplace", event.target.value)
          }
        />
      </label>
      {selectedDepartment.taskNote && (
        <div
          className="application-policy-note form-wide"
          style={{ whiteSpace: "pre-line" }}
        >
          {selectedDepartment.taskNote}
        </div>
      )}
      {selectedDepartment.fields.map((field) => (
        <label className="form-wide" key={field.key}>
          {field.label}
          {field.type === "textarea" ? (
            <textarea
              required={field.required}
              minLength={field.minLength}
              maxLength={field.maxLength}
              rows={4}
              placeholder={field.placeholder}
              value={application.departmentAnswers[field.key] ?? ""}
              onChange={(event) =>
                updateDepartmentAnswer(field.key, event.target.value)
              }
            />
          ) : field.type === "select" ? (
            <select
              required={field.required}
              value={application.departmentAnswers[field.key] ?? ""}
              onChange={(event) =>
                updateDepartmentAnswer(field.key, event.target.value)
              }
            >
              <option value="">Bir seçenek seç</option>
              {field.options?.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={field.type}
              required={field.required}
              minLength={field.minLength}
              maxLength={field.maxLength}
              placeholder={field.placeholder}
              value={application.departmentAnswers[field.key] ?? ""}
              onChange={(event) =>
                updateDepartmentAnswer(field.key, event.target.value)
              }
            />
          )}
        </label>
      ))}
      <label className="form-wide">
        Ekibimize katılma motivasyonunuz nedir? (Min 50 kelime)
        <textarea
          required
          minLength={20}
          maxLength={2000}
          rows={4}
          value={application.motivation}
          onChange={(event) => updateApplication("motivation", event.target.value)}
        />
      </label>
      <label className="honeypot-field" aria-hidden="true">
        Website
        <input
          tabIndex={-1}
          autoComplete="off"
          value={application.website}
          onChange={(event) => updateApplication("website", event.target.value)}
        />
      </label>
      <label className="privacy-consent form-wide">
        <input
          type="checkbox"
          required
          checked={application.privacyAccepted}
          onChange={(event) => updatePrivacyAccepted(event.target.checked)}
          disabled={!site.settings.applicationPolicyUrl}
        />
        <span>
          Başvurumun değerlendirilmesi için bilgilerimin işlenmesini kabul
          ediyorum.{" "}
          {site.settings.applicationPolicyUrl && (
            <a
              href={site.settings.applicationPolicyUrl}
              target="_blank"
              rel="noreferrer"
            >
              Aydınlatma metnini oku
            </a>
          )}
        </span>
      </label>
      {!site.settings.applicationPolicyUrl && (
        <p className="application-policy-note form-wide">
          Başvuru formu, yönetim paneline aydınlatma metni bağlantısı
          eklendiğinde açılacaktır.
        </p>
      )}
      {!site.settings.applicationOpen && (
        <p className="application-policy-note form-wide">
          Ekip başvuruları şu anda açık değil.
        </p>
      )}
      {siteError && (
        <p className="application-policy-note form-wide">{siteError}</p>
      )}
      {applicationMessage && (
        <p className="form-message success form-wide" role="status">
          {applicationMessage}
        </p>
      )}
      {applicationError && (
        <p className="form-message error form-wide" role="alert">
          {applicationError}
        </p>
      )}
      <button
        className="button button-dark form-wide"
        type="submit"
        disabled={!canSubmitApplication || submitting}
      >
        {submitting
          ? "Gönderiliyor…"
          : `${application.department} departmanına başvur`}{" "}
        <span aria-hidden="true">↗</span>
      </button>
    </form>
  );
}
