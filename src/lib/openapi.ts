export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "ShopSphere E-commerce API",
    version: "1.0.0",
    description:
      "OpenAPI documentation for the ShopSphere MVP. Better Auth handles many /api/auth/* endpoints internally; this spec documents the main project endpoints.",
  },
  servers: [{ url: "http://localhost:3000", description: "Local development" }],
  tags: [
    { name: "Auth", description: "Authentication endpoints handled by Better Auth" },
    { name: "Reviews", description: "Product review endpoints" },
    { name: "Cart", description: "Cart APIs for logged-in users; guest cart uses localStorage and syncs on sign-in" },
    { name: "Wishlist", description: "Wishlist APIs for logged-in users" },
    { name: "Orders", description: "Checkout and order APIs" },
    { name: "Returns", description: "Cancellation and return request APIs" },
    { name: "Account", description: "Account and saved address APIs" },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "better-auth.session_token",
        description: "Better Auth session cookie",
      },
    },
  },
  paths: {
    "/api/auth/{all}": {
      get: {
        tags: ["Auth"],
        summary: "Better Auth catch-all GET",
        description:
          "Handled by Better Auth. Includes session, callbacks, and other auth GET endpoints depending on configuration.",
        parameters: [
          {
            name: "all",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "Catch-all auth path segment(s), e.g. get-session",
          },
        ],
        responses: {
          "200": { description: "Auth response (shape depends on endpoint)" },
        },
      },
      post: {
        tags: ["Auth"],
        summary: "Better Auth catch-all POST",
        description:
          "Handled by Better Auth. Includes sign-up, sign-in, sign-out, etc., depending on configuration.",
        parameters: [
          {
            name: "all",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "Catch-all auth path segment(s), e.g. sign-in/email",
          },
        ],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties: true },
            },
          },
        },
        responses: {
          "200": { description: "Auth response (shape depends on endpoint)" },
        },
      },
    },
    "/api/cart": {
      get: {
        tags: ["Cart"],
        summary: "Get current user's cart",
        security: [{ cookieAuth: [] }],
        responses: { "200": { description: "Cart items" }, "401": { description: "Unauthorized" } },
      },
      post: {
        tags: ["Cart"],
        summary: "Add item to cart / increment quantity",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["productId"],
                properties: {
                  productId: { type: "string", format: "uuid" },
                  variantId: { type: "string", format: "uuid", nullable: true },
                  quantity: { type: "integer", minimum: 1, maximum: 99 },
                },
              },
            },
          },
        },
        responses: { "201": { description: "Updated cart" }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/cart/items/{itemId}": {
      patch: {
        tags: ["Cart"],
        summary: "Update cart item quantity (0 deletes)",
        security: [{ cookieAuth: [] }],
        parameters: [{ name: "itemId", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["quantity"], properties: { quantity: { type: "integer", minimum: 0, maximum: 99 } } } } } },
        responses: { "200": { description: "Updated cart" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } },
      },
      delete: {
        tags: ["Cart"],
        summary: "Remove cart item",
        security: [{ cookieAuth: [] }],
        parameters: [{ name: "itemId", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Updated cart" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } },
      },
    },
    "/api/cart/sync": {
      post: {
        tags: ["Cart"],
        summary: "Sync guest local cart into DB cart on sign-in",
        security: [{ cookieAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", properties: { items: { type: "array", items: { type: "object", properties: { productId: { type: "string", format: "uuid" }, variantId: { type: "string", format: "uuid", nullable: true }, quantity: { type: "integer", minimum: 1, maximum: 99 } } } } } } } } },
        responses: { "200": { description: "Synced cart" }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/wishlist": {
      get: { tags: ["Wishlist"], summary: "Get current user's wishlist", security: [{ cookieAuth: [] }], responses: { "200": { description: "Wishlist items" }, "401": { description: "Unauthorized" } } },
      post: {
        tags: ["Wishlist"],
        summary: "Add product to wishlist",
        security: [{ cookieAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["productId"], properties: { productId: { type: "string", format: "uuid" } } } } } },
        responses: { "201": { description: "Wishlist updated" }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/wishlist/{productId}": {
      delete: {
        tags: ["Wishlist"],
        summary: "Remove product from wishlist",
        security: [{ cookieAuth: [] }],
        parameters: [{ name: "productId", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Wishlist updated" }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/orders": {
      get: {
        tags: ["Orders"],
        summary: "List current user's orders",
        security: [{ cookieAuth: [] }],
        responses: { "200": { description: "Orders" }, "401": { description: "Unauthorized" } },
      },
      post: {
        tags: ["Orders"],
        summary: "Create order from current user's cart (mock checkout)",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["fullName", "phone", "line1", "city", "state", "postalCode", "country"],
                properties: {
                  fullName: { type: "string" },
                  phone: { type: "string" },
                  line1: { type: "string" },
                  line2: { type: "string" },
                  city: { type: "string" },
                  state: { type: "string" },
                  postalCode: { type: "string" },
                  country: { type: "string", default: "India" },
                  paymentMethod: { type: "string", enum: ["cod_mock", "mock_card"] },
                  deliveryMethod: { type: "string", enum: ["standard", "express"] },
                  couponCode: { type: "string" },
                },
              },
            },
          },
        },
        responses: { "201": { description: "Order created" }, "400": { description: "Invalid input, empty cart, or invalid coupon" }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/orders/{id}": {
      get: {
        tags: ["Orders"],
        summary: "Fetch order confirmation/details",
        security: [{ cookieAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Order detail" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } },
      },
    },
    "/api/orders/{id}/tracking": {
      get: {
        tags: ["Orders"],
        summary: "Get status timeline for order",
        security: [{ cookieAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Tracking timeline" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } },
      },
    },
    "/api/orders/{id}/cancel": {
      post: {
        tags: ["Orders"],
        summary: "Cancel eligible order (MVP rule)",
        security: [{ cookieAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Cancelled" }, "400": { description: "Not eligible" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } },
      },
      patch: {
        tags: ["Orders"],
        summary: "Cancel eligible order (MVP rule)",
        security: [{ cookieAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Cancelled" }, "400": { description: "Not eligible" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } },
      },
    },
    "/api/orders/checkout": {
      post: {
        tags: ["Orders"],
        summary: "Validate cart, apply coupon/delivery, create order, clear cart",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["fullName", "phone", "line1", "city", "state", "postalCode", "country"],
                properties: {
                  fullName: { type: "string" }, phone: { type: "string" }, line1: { type: "string" }, line2: { type: "string" },
                  city: { type: "string" }, state: { type: "string" }, postalCode: { type: "string" }, country: { type: "string", default: "India" },
                  paymentMethod: { type: "string", enum: ["cod_mock", "mock_card"] },
                  deliveryMethod: { type: "string", enum: ["standard", "express"] },
                  couponCode: { type: "string" },
                },
              },
            },
          },
        },
        responses: { "201": { description: "Order created" }, "400": { description: "Invalid input, empty cart, or invalid coupon" }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/addresses": {
      get: { tags: ["Account"], summary: "List saved addresses", security: [{ cookieAuth: [] }], responses: { "200": { description: "Addresses" }, "401": { description: "Unauthorized" } } },
      post: { tags: ["Account"], summary: "Create saved address", security: [{ cookieAuth: [] }], responses: { "201": { description: "Created" }, "400": { description: "Invalid input" }, "401": { description: "Unauthorized" } } },
    },
    "/api/addresses/{id}": {
      patch: { tags: ["Account"], summary: "Update saved address", security: [{ cookieAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }], responses: { "200": { description: "Updated" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } } },
      delete: { tags: ["Account"], summary: "Delete saved address", security: [{ cookieAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }], responses: { "200": { description: "Deleted" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } } },
    },
    "/api/account/profile": {
      get: { tags: ["Account"], summary: "Read profile", security: [{ cookieAuth: [] }], responses: { "200": { description: "Profile" }, "401": { description: "Unauthorized" } } },
      patch: { tags: ["Account"], summary: "Update profile", security: [{ cookieAuth: [] }], responses: { "200": { description: "Profile updated" }, "400": { description: "Invalid input" }, "401": { description: "Unauthorized" } } },
    },
    "/api/account/addresses": {
      get: { tags: ["Account"], summary: "List saved addresses", security: [{ cookieAuth: [] }], responses: { "200": { description: "Addresses" }, "401": { description: "Unauthorized" } } },
      post: { tags: ["Account"], summary: "Create saved address", security: [{ cookieAuth: [] }], responses: { "201": { description: "Created" }, "400": { description: "Invalid input" }, "401": { description: "Unauthorized" } } },
    },
    "/api/account/addresses/{id}": {
      patch: { tags: ["Account"], summary: "Update saved address", security: [{ cookieAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }], responses: { "200": { description: "Updated" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } } },
      delete: { tags: ["Account"], summary: "Delete saved address", security: [{ cookieAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }], responses: { "200": { description: "Deleted" }, "401": { description: "Unauthorized" }, "404": { description: "Not found" } } },
    },
    "/api/returns": {
      get: { tags: ["Returns"], summary: "List return/cancel requests", security: [{ cookieAuth: [] }], responses: { "200": { description: "Requests" }, "401": { description: "Unauthorized" } } },
      post: {
        tags: ["Returns"],
        summary: "Request a cancellation or return for an owned order",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["orderId", "type", "reason"],
                properties: {
                  orderId: { type: "string", format: "uuid" },
                  type: { type: "string", enum: ["cancel", "return"] },
                  reason: { type: "string", minLength: 5, maxLength: 500 },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Request created" },
          "400": { description: "Invalid input, duplicate request, or ineligible order" },
          "401": { description: "Unauthorized" },
          "404": { description: "Order not found" },
        },
      },
    },
    "/api/products/{slug}/reviews": {
      post: {
        tags: ["Reviews"],
        summary: "Create a product review",
        description:
          "Creates a review for a product. Requires an authenticated session. Accepts multipart/form-data with optional image upload to ImageKit.",
        parameters: [
          {
            name: "slug",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "Product slug",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["rating", "comment"],
                properties: {
                  rating: {
                    type: "integer",
                    minimum: 1,
                    maximum: 5,
                    example: 5,
                  },
                  comment: {
                    type: "string",
                    minLength: 1,
                    maxLength: 1000,
                    example: "Great quality and fit!",
                  },
                  image: {
                    type: "string",
                    format: "binary",
                    description: "Optional product image (JPG/PNG/WebP, max 5MB)",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Review created",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { ok: { type: "boolean", example: true } },
                },
              },
            },
          },
          "400": { description: "Invalid input or image" },
          "401": { description: "Unauthorized - user must be signed in" },
          "404": { description: "Product not found" },
          "500": { description: "Image upload or server error" },
        },
      },
    },
  },
} as const;
