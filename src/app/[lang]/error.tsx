"use client";

import { useEffect } from "react";
import { useErrorCopy } from "@/components/ErrorCopy";
import { Heart } from "@/components/Icons";

// Shown when a page fails while rendering. The header and footer (in the layout) stay in place.
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const copy = useErrorCopy();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="sadrzaj" tabIndex={-1}>
      <div className="wrap notfound" role="alert">
        <div className="notfound-art" aria-hidden="true">
          <Heart size={96} rotate={-12} />
        </div>
        <h1 className="t-h2">{copy?.title ?? "Nešto je pošlo naopako"}</h1>
        <p className="t-lead">{copy?.text ?? "Probaj ponovo za koji trenutak."}</p>
        <div className="hero-actions">
          <button type="button" className="btn" onClick={() => retry()}>
            {copy?.retry ?? "Probaj ponovo"}
          </button>
        </div>
      </div>
    </main>
  );
}
