const errorSchema = {
  type: "object",
  properties: {
    error: { type: "string", example: "Unauthorized" },
    details: { type: "object", additionalProperties: true },
  },
};

const addressProps = {
  fullName: { type: "string", example: "Aanya Sharma" },
  phone: { type: "string", example: "9876543210" },
  line1: { type: "string", example: "221B Baker Street" },
  line2: { type: "string", example: "Apt 4", nullable: true },
  city: { type: "string", example: "Mumbai" },
  state: { type: "string", example: "Maharashtra" },
  postalCode: { type: "string", example: "400001" },
  country: { type: "string", example: "India", default: "India" },
  isDefault: { type: "boolean", example: false },
};

const addressSchema = {
  type: "object",
  properties: { id: { type: "string", format: "uuid" }, ...addressProps },
};

const checkoutBody = {
  type: "object",
  required: ["fullName", "phone", "line1", "city", "state", "postalCode", "country"],
  properties: {
    ...addressProps,
    paymentMethod: { type: "string", enum: ["cod_mock", "mock_card"], default: "cod_mock", description: "Mock payment only. No real payment collected." },
    deliveryMethod: { type: "string", enum: ["standard", "express"], default: "standard" },
    couponCode: { type: "string", example: "SPHERE10", description: "Optional mock coupons: SPHERE10, LUXE500" },
  },
};

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "ShopSphere E-commerce API",
    version: "1.0.0",
    description:
      "OpenAPI documentation for ShopSphere MVP APIs.\n\n" +
      "## How to use\n" +
      "- **Public endpoints** can be called directly.\n" +
      "- **Protected endpoints** require a Better Auth session cookie (`better-auth.session_token`).\n" +
      "- To test protected endpoints in Swagger UI: sign in via the website (`/sign-in`) in the same browser, then use Swagger UI on the same host.\n" +
      "- **Better Auth** owns `/api/auth/*`; this spec documents the catch-all and the project-owned endpoints.\n\n" +
      "## Conventions\n" +
      "- API handlers live at `src/app/api/<route>/route.ts`.\n" +
      "- HTTP methods map to exported functions: `GET`, `POST`, `PATCH`, `DELETE`.\n" +
      "- Dynamic params use `[id]`, `[slug]`, `[itemId]`, `[productId]`.\n" +
      "- Validation uses Zod; owner checks are enforced on user/order/account resources.",
    contact: { name: "ShopSphere Team" },
  },
  servers: [
    { url: "/", description: "Current host (recommended for Swagger UI)" },
    { url: "http://localhost:3000", description: "Local development" },
  ],
  tags: [
    { name: "Auth", description: "Better Auth catch-all endpoints" },
    { name: "Account", description: "Profile and saved addresses for the signed-in user" },
    { name: "Cart", description: "Signed-in DB cart; guest cart uses localStorage and /api/cart/sync on sign-in" },
    { name: "Wishlist", description: "Signed-in user wishlist" },
    { name: "Orders", description: "Mock checkout, order history/detail, tracking, cancellation" },
    { name: "Products", description: "Public product catalog" },
    { name: "Returns", description: "Cancellation and return requests" },
    { name: "Reviews", description: "Product reviews" },
    { name: "System", description: "Documentation/system endpoints" },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "better-auth.session_token",
        description: "Better Auth session cookie. Sign in through the website on the same host before calling protected endpoints.",
      },
    },
    schemas: {
      Error: errorSchema,
      Address: addressSchema,
      AddressInput: { type: "object", required: ["fullName", "phone", "line1", "city", "state", "postalCode", "country"], properties: addressProps },
      Product: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          name: { type: "string" },
          slug: { type: "string" },
          price: { type: "string" },
          compareAtPrice: { type: "string", nullable: true },
          isOffer: { type: "boolean" },
          offerLabel: { type: "string", nullable: true },
          imageUrl: { type: "string", nullable: true },
          categorySlug: { type: "string" },
          categoryName: { type: "string" },
          stock: { type: "integer" },
        },
      },
      CheckoutInput: checkoutBody,
      CartAddInput: {
        type: "object",
        required: ["productId"],
        properties: {
          productId: { type: "string", format: "uuid" },
          variantId: { type: "string", format: "uuid", nullable: true },
          quantity: { type: "integer", minimum: 1, maximum: 99, default: 1 },
        },
      },
      CartSyncInput: {
        type: "object",
        properties: {
          items: {
            type: "array",
            items: {
              type: "object",
              required: ["productId", "quantity"],
              properties: {
                productId: { type: "string", format: "uuid" },
                variantId: { type: "string", format: "uuid", nullable: true },
                quantity: { type: "integer", minimum: 1, maximum: 99 },
              },
            },
          },
        },
      },
      ReturnInput: {
        type: "object",
        required: ["orderId", "type", "reason"],
        properties: {
          orderId: { type: "string", format: "uuid" },
          type: { type: "string", enum: ["cancel", "return"] },
          reason: { type: "string", minLength: 5, maxLength: 500, example: "Size did not fit as expected." },
        },
      },
      ProfileUpdateInput: {
        type: "object",
        required: ["name"],
        properties: { name: { type: "string", minLength: 2, maxLength: 120, example: "Aanya Sharma" } },
      },
    },
  },
  paths: {
    "/api/auth/{all}": {
      get: {
        tags: ["Auth"],
        summary: "Better Auth catch-all GET",
        description: "Handled by Better Auth. Includes session, callbacks, and other GET auth endpoints depending on configuration.",
        parameters: [{ name: "all", in: "path", required: true, schema: { type: "string" }, description: "Catch-all path, e.g. get-session" }],
        responses: { "200": { description: "Auth response (shape depends on endpoint)" } },
      },
      post: {
        tags: ["Auth"],
        summary: "Better Auth catch-all POST",
        description: "Handled by Better Auth. Includes sign-up, sign-in, sign-out, password reset, etc., depending on configuration.",
        parameters: [{ name: "all", in: "path", required: true, schema: { type: "string" }, description: "Catch-all path, e.g. sign-in/email" }],
        requestBody: { required: false, content: { "application/json": { schema: { type: "object", additionalProperties: true } } } },
        responses: { "200": { description: "Auth response (shape depends on endpoint)" } },
      },
    },

    "/api/account/profile": {
      get: {
        tags: ["Account"], summary: "Get current user profile", security: [{ cookieAuth: [] }],
        responses: {
          "200": { description: "Profile", content: { "application/json": { schema: { type: "object", properties: { profile: { type: "object", properties: { id: { type: "string" }, name: { type: "string" }, email: { type: "string", format: "email" }, image: { type: "string", nullable: true }, createdAt: { type: "string", format: "date-time" } } } } } } } },
          "401": { description: "Unauthorized", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
      patch: {
        tags: ["Account"], summary: "Update current user profile", security: [{ cookieAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ProfileUpdateInput" } } } },
        responses: {
          "200": { description: "Profile updated" },
          "400": { description: "Invalid input", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "401": { description: "Unauthorized", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },

    "/api/account/addresses": {
      get: { tags: ["Account"], summary: "List saved addresses", security: [{ cookieAuth: [] }], responses: { "200": { description: "Addresses" }, "401": { description: "Unauthorized" } } },
      post: {
        tags: ["Account"], summary: "Create saved address", security: [{ cookieAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/AddressInput" } } } },
        responses: { "201": { description: "Created" }, "400": { description: "Invalid input" }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/account/addresses/{id}": {
      patch: {
        tags: ["Account"], summary: "Update saved address", security: [{ cookieAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/AddressInput" } } } },
        responses: { "200": { description: "Updated" }, "400": { description: "Invalid input" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } },
      },
      delete: {
        tags: ["Account"], summary: "Delete saved address", security: [{ cookieAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Deleted" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } },
      },
    },

    "/api/addresses": {
      get: { tags: ["Account"], summary: "List saved addresses (alias)", description: "Alias of /api/account/addresses for compatibility.", security: [{ cookieAuth: [] }], responses: { "200": { description: "Addresses" }, "401": { description: "Unauthorized" } } },
      post: { tags: ["Account"], summary: "Create saved address (alias)", description: "Alias of /api/account/addresses.", security: [{ cookieAuth: [] }], requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/AddressInput" } } } }, responses: { "201": { description: "Created" }, "400": { description: "Invalid input" }, "401": { description: "Unauthorized" } } },
    },
    "/api/addresses/{id}": {
      patch: { tags: ["Account"], summary: "Update saved address (alias)", security: [{ cookieAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }], requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/AddressInput" } } } }, responses: { "200": { description: "Updated" }, "400": { description: "Invalid input" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } } },
      delete: { tags: ["Account"], summary: "Delete saved address (alias)", security: [{ cookieAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }], responses: { "200": { description: "Deleted" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } } },
    },

    "/api/cart": {
      get: { tags: ["Cart"], summary: "Get current user's cart", security: [{ cookieAuth: [] }], responses: { "200": { description: "Cart items" }, "401": { description: "Unauthorized" } } },
      post: {
        tags: ["Cart"], summary: "Add item / increment quantity", security: [{ cookieAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/CartAddInput" } } } },
        responses: { "200": { description: "Updated cart" }, "201": { description: "Updated cart" }, "400": { description: "Invalid input" }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/cart/items/{itemId}": {
      patch: {
        tags: ["Cart"], summary: "Update cart item quantity (0 deletes)", security: [{ cookieAuth: [] }],
        parameters: [{ name: "itemId", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["quantity"], properties: { quantity: { type: "integer", minimum: 0, maximum: 99 } } } } } },
        responses: { "200": { description: "Updated cart" }, "400": { description: "Invalid input" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } },
      },
      delete: {
        tags: ["Cart"], summary: "Remove cart item", security: [{ cookieAuth: [] }],
        parameters: [{ name: "itemId", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Updated cart" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } },
      },
    },
    "/api/cart/sync": {
      post: {
        tags: ["Cart"], summary: "Sync guest local cart into DB cart on sign-in", security: [{ cookieAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/CartSyncInput" } } } },
        responses: { "200": { description: "Synced cart" }, "401": { description: "Unauthorized" } },
      },
    },

    "/api/wishlist": {
      get: { tags: ["Wishlist"], summary: "Get current user's wishlist", security: [{ cookieAuth: [] }], responses: { "200": { description: "Wishlist items" }, "401": { description: "Unauthorized" } } },
      post: {
        tags: ["Wishlist"], summary: "Add product to wishlist", security: [{ cookieAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["productId"], properties: { productId: { type: "string", format: "uuid" } } } } } },
        responses: { "201": { description: "Wishlist updated" }, "400": { description: "Invalid input" }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/wishlist/{productId}": {
      delete: {
        tags: ["Wishlist"], summary: "Remove product from wishlist", security: [{ cookieAuth: [] }],
        parameters: [{ name: "productId", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Wishlist updated" }, "401": { description: "Unauthorized" } },
      },
    },

    "/api/orders": {
      get: { tags: ["Orders"], summary: "List current user's orders", security: [{ cookieAuth: [] }], responses: { "200": { description: "Orders" }, "401": { description: "Unauthorized" } } },
      post: {
        tags: ["Orders"], summary: "Create order from current user's cart (mock checkout)", security: [{ cookieAuth: [] }],
        description: "Creates a mock/COD order from the signed-in user's cart. Validates cart, coupon, and delivery method; creates order records; clears cart.",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/CheckoutInput" } } } },
        responses: { "201": { description: "Order created" }, "400": { description: "Invalid input, empty cart, or invalid coupon" }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/orders/checkout": {
      post: {
        tags: ["Orders"], summary: "Checkout (alias of POST /api/orders)", security: [{ cookieAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/CheckoutInput" } } } },
        responses: { "201": { description: "Order created" }, "400": { description: "Invalid input, empty cart, or invalid coupon" }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/orders/{id}": {
      get: {
        tags: ["Orders"], summary: "Get order confirmation/details (owner-only)", security: [{ cookieAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Order detail" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } },
      },
    },
    "/api/orders/{id}/tracking": {
      get: {
        tags: ["Orders"], summary: "Get order tracking timeline (owner-only)", security: [{ cookieAuth: [] }],
        description: "Returns status timeline from DB. MVP behavior may auto-advance processing→shipped→delivered based on elapsed time.",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Tracking timeline" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } },
      },
    },
    "/api/orders/{id}/cancel": {
      post: {
        tags: ["Orders"], summary: "Cancel eligible order (MVP rule)", security: [{ cookieAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: { required: false, content: { "application/json": { schema: { type: "object", properties: { reason: { type: "string", minLength: 5, maxLength: 500 } } } } } },
        responses: { "200": { description: "Cancelled" }, "400": { description: "Not eligible / invalid input" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } },
      },
      patch: {
        tags: ["Orders"], summary: "Cancel eligible order (MVP rule)", security: [{ cookieAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: { required: false, content: { "application/json": { schema: { type: "object", properties: { reason: { type: "string", minLength: 5, maxLength: 500 } } } } } },
        responses: { "200": { description: "Cancelled" }, "400": { description: "Not eligible / invalid input" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } },
      },
    },

    "/api/returns": {
      get: { tags: ["Returns"], summary: "List return/cancel requests", security: [{ cookieAuth: [] }], responses: { "200": { description: "Requests" }, "401": { description: "Unauthorized" } } },
      post: {
        tags: ["Returns"], summary: "Create return/cancel request", security: [{ cookieAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ReturnInput" } } } },
        responses: { "201": { description: "Request created" }, "400": { description: "Invalid input, duplicate, or ineligible order" }, "401": { description: "Unauthorized" }, "404": { description: "Order not found" } },
      },
    },

    "/api/products": {
      get: {
        tags: ["Products"],
        summary: "List all products (public)",
        description: "Returns every product with its id, slug, price, image and category. Use an id with the wishlist and cart APIs.",
        responses: {
          "200": { description: "Products", content: { "application/json": { schema: { type: "object", properties: { items: { type: "array", items: { $ref: "#/components/schemas/Product" } } } } } } },
        },
      },
    },

    "/api/products/{slug}/reviews": {
      post: {
        tags: ["Reviews"],
        summary: "Create a product review (authenticated)",
        description: "Accepts `multipart/form-data`. Optional image upload to ImageKit (JPG/PNG/WebP, max 5MB).",
        security: [{ cookieAuth: [] }],
        parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" }, description: "Product slug" }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["rating", "comment"],
                properties: {
                  rating: { type: "integer", minimum: 1, maximum: 5, example: 5 },
                  comment: { type: "string", minLength: 1, maxLength: 1000, example: "Great quality and fit!" },
                  image: { type: "string", format: "binary", description: "Optional image (JPG/PNG/WebP, max 5MB)" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Review created", content: { "application/json": { schema: { type: "object", properties: { ok: { type: "boolean", example: true } } } } } },
          "400": { description: "Invalid input or image" },
          "401": { description: "Unauthorized" },
          "404": { description: "Product not found" },
          "500": { description: "Image upload or server error" },
        },
      },
    },

    "/api/openapi": {
      get: {
        tags: ["System"],
        summary: "Get OpenAPI spec JSON",
        description: "Returns this OpenAPI document. Used by Swagger UI at /api-docs.",
        responses: { "200": { description: "OpenAPI JSON" } },
      },
    },
  },
} as const;