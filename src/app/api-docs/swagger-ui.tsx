"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    SwaggerUIBundle?: (config: Record<string, unknown>) => unknown;
  }
}

const SWAGGER_CSS_ID = "swagger-ui-cdn-css";
const SWAGGER_SCRIPT_ID = "swagger-ui-cdn-script";
const SWAGGER_CSS_HREF = "https://unpkg.com/swagger-ui-dist@5/swagger-ui.css";
const SWAGGER_SCRIPT_SRC = "https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js";

function loadCss() {
  if (document.getElementById(SWAGGER_CSS_ID)) return;
  const link = document.createElement("link");
  link.id = SWAGGER_CSS_ID;
  link.rel = "stylesheet";
  link.href = SWAGGER_CSS_HREF;
  document.head.appendChild(link);
}

function loadScript() {
  const existing = document.getElementById(SWAGGER_SCRIPT_ID) as HTMLScriptElement | null;
  if (existing) {
    if (window.SwaggerUIBundle) return Promise.resolve();
    return new Promise<void>((resolve, reject) => {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load Swagger UI script")), { once: true });
    });
  }

  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.id = SWAGGER_SCRIPT_ID;
    script.src = SWAGGER_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Swagger UI script"));
    document.body.appendChild(script);
  });
}

export function SwaggerDocs() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;

    async function mount() {
      try {
        loadCss();
        await loadScript();
        if (cancelled || !container || !window.SwaggerUIBundle) return;
        container.innerHTML = "";
        const bundle = window.SwaggerUIBundle as unknown as ((config: Record<string, unknown>) => unknown) & {
          presets?: { apis?: unknown };
        };
        const presets = bundle.presets?.apis ? [bundle.presets.apis] : [];
        bundle({
          url: "/api/openapi",
          domNode: container,
          deepLinking: true,
          presets,
          layout: "BaseLayout",
        });
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load API docs");
      }
    }

    void mount();
    return () => {
      cancelled = true;
      if (container) container.innerHTML = "";
    };
  }, []);

  if (error) {
    return <div className="p-6 text-sm text-[#6E6A65]">Could not load API docs. Please refresh the page.</div>;
  }

  return <div ref={containerRef} className="min-h-[60vh]" />;
}
