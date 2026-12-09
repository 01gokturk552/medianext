"use client";

import { useRef, useState } from "react";

type Props = {
  applicationId: string;
  existingPhoto?: string | null;
};

export default function ReferencePhotoCapture({
  applicationId,
  existingPhoto,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [savedPhoto, setSavedPhoto] = useState<string | null>(
    existingPhoto ?? null,
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  }

  async function startCamera() {
    setError("");
    setMessage("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setCameraOn(true);
    } catch {
      setError("Kamera açılamadı. Tarayıcı izni verdiğinizden emin olun.");
    }
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(video, 0, 0);
    setPreview(canvas.toDataURL("image/jpeg", 0.82));
    stopCamera();
  }

  async function retake() {
    setPreview(null);
    await startCamera();
  }

  async function savePhoto() {
    if (!preview) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/admin/applications/${applicationId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photo: preview }),
      });
      const result: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const text =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Fotoğraf kaydedilemedi.";
        throw new Error(text);
      }
      setMessage("Referans fotoğrafı kaydedildi.");
      setSavedPhoto(preview);
      setPreview(null);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Fotoğraf kaydedilemedi.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="photo-capture">
      <h3>Referans fotoğrafı</h3>
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="photo-preview" src={preview} alt="Referans fotoğraf önizleme" />
      ) : cameraOn ? (
        <video ref={videoRef} className="photo-video" playsInline muted />
      ) : savedPhoto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="photo-preview" src={savedPhoto} alt="Kayıtlı referans fotoğraf" />
      ) : (
        <video ref={videoRef} className="photo-video" playsInline muted />
      )}
      <div className="photo-capture-actions">
        {!cameraOn && !preview && (
          <button type="button" className="admin-signout" onClick={() => void startCamera()}>
            {savedPhoto ? "Yeniden çek" : "Kamerayı aç"}
          </button>
        )}
        {cameraOn && !preview && (
          <button type="button" className="admin-signout" onClick={capturePhoto}>
            Fotoğraf çek
          </button>
        )}
        {preview && (
          <>
            <button type="button" className="admin-signout" onClick={() => void retake()}>
              Tekrar çek
            </button>
            <button
              type="button"
              className="admin-signout"
              onClick={() => void savePhoto()}
              disabled={saving}
            >
              {saving ? "Kaydediliyor…" : "Kaydet"}
            </button>
          </>
        )}
        {cameraOn && !preview && (
          <button type="button" className="admin-signout" onClick={stopCamera}>
            Kapat
          </button>
        )}
      </div>
      {message && <p className="form-message success">{message}</p>}
      {error && <p className="form-message error" role="alert">{error}</p>}
    </div>
  );
}
