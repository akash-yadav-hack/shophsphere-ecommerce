import { SwaggerDocs } from "./swagger-ui";

export default function ApiDocsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">API Docs</h1>
        <p className="mt-2 text-muted-foreground">
          Swagger UI for ShopSphere project APIs. OpenAPI spec: <code>/api/openapi</code>
        </p>
      </div>
      <div className="overflow-hidden rounded-xl border bg-white">
        <SwaggerDocs />
      </div>
    </div>
  );
}
