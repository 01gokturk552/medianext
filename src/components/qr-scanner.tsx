"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type BarcodeDetectorInstance = {
  detect: (source: CanvasImageSource) => Promise<{ rawValue: string }[]>;
};

type BarcodeDetectorCtor = new (options?: {
  formats?: string[];
}) => BarcodeDetectorInstance;

function extractApplicationId(value: string) {
  const match = value.match(
    /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i,
  );
  return match ? match[1] : null;
}

export default function QrScanner() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState("");
  const [manualId, setManualId] = useState("");
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    let raf = 0;

    async function start() {
      const Detector = (
        window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }
      ).BarcodeDetector;
      if (!Detector) {
        setError(
          "Tarayıcınız QR okuma desteklemiyor — kodu manuel girebilirsiniz.",
        );
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (cancelled || !videoRef.current) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setScanning(true);

        const detector = new Detector({ formats: ["qr_code"] });
        const tick = async () => {
          if (cancelled || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            const raw = codes[0]?.rawValue;
            const id = raw ? extractApplicationId(raw) : null;
            if (id) {
              router.push(`/kapi/${id}`);
              return;
            }
          } catch {
            // kare işleme hataları taramayı durdurmaz
          }
          raf = requestAnimationFrame(() => void tick());
        };
        void tick();
      } catch {
        setError("Kamera açılamadı — izin verin veya kodu manuel girin.");
      }
    }

    void start();
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [router]);

  return (
    <div className="admin-stack">
      <div className="qr-scanner-box">
        <video ref={videoRef} playsInline muted className="qr-scanner-video" />
        {!scanning && !error && <p>Kamera başlatılıyor…</p>}
        {error && <p className="admin-form-note">{error}</p>}
      </div>
      <form
        className="admin-form"
        onSubmit={(event) => {
          event.preventDefault();
          const id = extractApplicationId(manualId) ?? manualId.trim();
          if (id) router.push(`/kapi/${id}`);
        }}
      >
        <h3>Manuel giriş</h3>
        <label>
          Başvuru bağlantısı veya ID
          <input
            value={manualId}
            onChange={(event) => setManualId(event.target.value)}
            placeholder="/kapi/... veya UUID"
          />
        </label>
        <button className="button button-dark" type="submit">
          Aç <span aria-hidden="true">↗</span>
        </button>
      </form>
    </div>
  );
}
