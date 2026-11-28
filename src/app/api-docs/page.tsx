import { SwaggerDocs } from "./swagger-ui";

export default function ApiDocsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 border-b border-[#E5E0D8] pb-6">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Developer Handoff</p>
        <h1 className="mt-3 font-heading text-4xl font-medium tracking-tight text-[#141414] sm:text-5xl">API Documentation</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#6E6A65]">
          Swagger UI for ShopSphere APIs. Use this page to share endpoint contracts with your team.
        </p>
        <div className="mt-5 grid gap-3 text-sm text-[#141414] sm:grid-cols-2">
          <div className="border border-[#E5E0D8] bg-[#FAF8F5] p-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">OpenAPI Spec</p>
            <p className="mt-2"><code>/api/openapi</code></p>
          </div>
          <div className="border border-[#E5E0D8] bg-[#FAF8F5] p-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Protected Endpoints</p>
            <p className="mt-2 text-[#6E6A65]">Sign in at <code>/sign-in</code> in the same browser, then call secured endpoints here (cookie auth).</p>
          </div>
        </div>
        <div className="mt-4 border border-[#E5E0D8] bg-white p-4 text-sm text-[#6E6A65]">
          <p><span className="text-[#141414]">Rule:</span> handlers live in <code>src/app/api/&lt;route&gt;/route.ts</code>, HTTP methods are exported functions, dynamic params use <code>[id]/[slug]</code>, and Better Auth uses <code>/api/auth/[...all]/route.ts</code>.</p>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border bg-white">
        <SwaggerDocs />
      </div>
    </div>
  );
}