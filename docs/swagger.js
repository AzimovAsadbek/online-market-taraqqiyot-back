import swaggerJSDoc from "swagger-jsdoc";
import { config } from "../config/config.js";

export const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Online Market API",
      version: "1.0.0",
      description:
        "Online market API with JWT auth, catalog, cart, orders and admin endpoints.",
    },
    servers: [
      {
        url: `http://localhost:${config.port}`,
        description: "Local server",
      },
    ],
    tags: [
      { name: "Auth", description: "Authentication and session endpoints" },
      { name: "Categories", description: "Category catalog endpoints" },
      { name: "Products", description: "Product catalog endpoints" },
      { name: "Favorites", description: "User favorite product endpoints" },
      { name: "Likes", description: "Product like endpoints" },
      { name: "Cart", description: "Shopping cart endpoints" },
      { name: "Orders", description: "Order and checkout endpoints" },
      { name: "Admin", description: "Admin-only management endpoints" },
      { name: "Banners", description: "Homepage banner endpoints" },
      { name: "Settings", description: "Shop settings endpoints" },
      { name: "System", description: "Service health endpoints" },
    ],
    paths: {
      "/api/health": {
        get: {
          summary: "Health check",
          tags: ["System"],
          responses: {
            200: {
              description: "Service is healthy.",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      ok: { type: "boolean", example: true },
                      message: { type: "string", example: "Success" },
                      data: {
                        type: "object",
                        properties: {
                          status: { type: "string", example: "OK" },
                          environment: { type: "string", example: "development" },
                          uptime: { type: "number", example: 123.45 },
                          docs: { type: "string", nullable: true, example: "/api-docs" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/docs.json": {
        get: {
          summary: "Get OpenAPI JSON",
          tags: ["System"],
          responses: {
            200: {
              description: "OpenAPI document.",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    additionalProperties: true,
                  },
                },
              },
            },
          },
        },
      },
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      parameters: {
        ProductId: {
          in: "path",
          name: "id",
          required: true,
          schema: { type: "integer", minimum: 1 },
        },
        ProductIdParam: {
          in: "path",
          name: "productId",
          required: true,
          schema: { type: "integer", minimum: 1 },
        },
        CategoryId: {
          in: "path",
          name: "id",
          required: true,
          schema: { type: "integer", minimum: 1 },
        },
        CartItemId: {
          in: "path",
          name: "itemId",
          required: true,
          schema: { type: "integer", minimum: 1 },
        },
        OrderId: {
          in: "path",
          name: "id",
          required: true,
          schema: { type: "integer", minimum: 1 },
        },
        BannerId: {
          in: "path",
          name: "id",
          required: true,
          schema: { type: "integer", minimum: 1 },
        },
        Page: {
          in: "query",
          name: "page",
          required: false,
          schema: { type: "integer", minimum: 1, default: 1 },
        },
        Limit: {
          in: "query",
          name: "limit",
          required: false,
          schema: { type: "integer", minimum: 1, maximum: 100, default: 12 },
        },
        ProductSearch: {
          in: "query",
          name: "search",
          required: false,
          schema: { type: "string" },
        },
        ProductCategoryId: {
          in: "query",
          name: "categoryId",
          required: false,
          schema: { type: "integer", minimum: 1 },
        },
        MinPrice: {
          in: "query",
          name: "minPrice",
          required: false,
          schema: { type: "integer", minimum: 0 },
        },
        MaxPrice: {
          in: "query",
          name: "maxPrice",
          required: false,
          schema: { type: "integer", minimum: 0 },
        },
        ProductSort: {
          in: "query",
          name: "sort",
          required: false,
          schema: {
            type: "string",
            enum: ["newest", "price_asc", "price_desc", "popular"],
            default: "newest",
          },
        },
        FeaturedLimit: {
          in: "query",
          name: "limit",
          required: false,
          schema: { type: "integer", minimum: 1, maximum: 24, default: 8 },
        },
        OrderStatus: {
          in: "query",
          name: "status",
          required: false,
          schema: {
            type: "string",
            enum: ["new", "confirmed", "delivering", "delivered", "cancelled"],
          },
        },
        RecentOrdersLimit: {
          in: "query",
          name: "limit",
          required: false,
          schema: { type: "integer", minimum: 1, maximum: 20, default: 5 },
        },
      },
      schemas: {
        PaginationMeta: {
          type: "object",
          properties: {
            page: { type: "integer", example: 1 },
            limit: { type: "integer", example: 12 },
            total: { type: "integer", example: 42 },
            totalPages: { type: "integer", example: 4 },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: false },
            message: {
              type: "string",
              example: "Request validation failed.",
            },
            code: { type: "string", example: "VALIDATION_ERROR" },
            requestId: { type: "string", format: "uuid" },
            errors: {
              type: "object",
              additionalProperties: {
                type: "array",
                items: { type: "string" },
              },
              example: {
                phoneNumber: ["Phone number must be in +998901234567 format."],
              },
            },
          },
        },
        User: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            firstName: { type: "string", example: "Ali" },
            lastName: { type: "string", example: "Valiyev" },
            phoneNumber: { type: "string", example: "+998901234567" },
            role: { type: "string", enum: ["admin", "user"], example: "user" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        RegisterRequest: {
          type: "object",
          required: ["firstName", "phoneNumber", "password"],
          properties: {
            firstName: { type: "string", minLength: 2, maxLength: 60 },
            lastName: { type: "string", maxLength: 60 },
            phoneNumber: { type: "string", example: "+998901234567" },
            username: { type: "string", minLength: 3, maxLength: 32 },
            email: { type: "string", format: "email" },
            password: { type: "string", minLength: 6, maxLength: 72 },
            role: {
              type: "string",
              enum: ["admin", "user"],
              description:
                "Admin role is accepted only when ALLOW_ADMIN_REGISTRATION=true.",
            },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["password"],
          description: "Send either phoneNumber or email with password.",
          properties: {
            phoneNumber: { type: "string", example: "+998901234567" },
            email: { type: "string", format: "email", example: "user@example.com" },
            password: { type: "string" },
          },
        },
        AuthResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Login successful." },
            data: {
              type: "object",
              properties: {
                accessToken: { type: "string", example: "eyJhbGciOi..." },
                refreshToken: { type: "string", example: "eyJhbGciOi..." },
                user: { $ref: "#/components/schemas/User" },
              },
            },
          },
        },
        RefreshRequest: {
          type: "object",
          required: ["refreshToken"],
          properties: {
            refreshToken: {
              type: "string",
              description: "Current refresh token received from register/login/refresh.",
              example: "eyJhbGciOi...",
            },
          },
        },
        RefreshResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: {
              type: "string",
              example: "Token refreshed successfully.",
            },
            data: {
              type: "object",
              properties: {
                accessToken: { type: "string", example: "eyJhbGciOi..." },
                refreshToken: { type: "string", example: "eyJhbGciOi..." },
              },
            },
          },
        },
        LogoutRequest: {
          type: "object",
          properties: {
            refreshToken: {
              type: "string",
              description:
                "Refresh token to revoke. You may also send it as X-Refresh-Token or Authorization: Bearer.",
              example: "eyJhbGciOi...",
            },
          },
        },
        LogoutResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Logout successful." },
            data: {
              type: "object",
              properties: {
                revoked: { type: "boolean", example: true },
              },
            },
          },
        },
        MeResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            data: {
              type: "object",
              properties: {
                user: { $ref: "#/components/schemas/User" },
              },
            },
          },
        },
        Product: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            name: { type: "string", example: "Futbolka va shim" },
            description: {
              type: "string",
              example: "Bolalar uchun bahorgi kiyim.",
            },
            price: { type: "integer", example: 65000 },
            stock: { type: "integer", example: 99 },
            imageUrl: {
              type: "string",
              example: "https://images.uzum.uz/example/original.jpg",
            },
            images: {
              type: "array",
              items: { type: "string" },
            },
            categoryId: { type: "integer", example: 1 },
            categoryName: { type: "string", example: "Bolalar kiyimlari" },
            isLiked: { type: "boolean", example: false },
            isActive: { type: "boolean", example: true },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        ProductCreateRequest: {
          type: "object",
          required: ["name", "price"],
          description: "categoryId or categoryName is required.",
          properties: {
            name: { type: "string", minLength: 2, maxLength: 120 },
            description: { type: "string", maxLength: 1000 },
            price: { type: "integer", minimum: 1 },
            stock: { type: "integer", minimum: 0 },
            imageUrl: { type: "string", maxLength: 1000 },
            images: {
              type: "array",
              items: { type: "string" },
            },
            categoryId: { type: "integer", minimum: 1 },
            categoryName: { type: "string", minLength: 2, maxLength: 80 },
            isActive: { type: "boolean" },
          },
        },
        ProductUpdateRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            name: { type: "string", minLength: 2, maxLength: 120 },
            description: { type: "string", maxLength: 1000 },
            price: { type: "integer", minimum: 1 },
            stock: { type: "integer", minimum: 0 },
            imageUrl: { type: "string", maxLength: 1000 },
            images: {
              type: "array",
              items: { type: "string" },
            },
            categoryId: { type: "integer", minimum: 1 },
            categoryName: { type: "string", minLength: 2, maxLength: 80 },
            isActive: { type: "boolean" },
          },
        },
        ProductResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Product updated." },
            data: { $ref: "#/components/schemas/Product" },
          },
        },
        ProductListResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/Product" },
            },
          },
        },
        ProductPaginatedResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/Product" },
            },
            meta: { $ref: "#/components/schemas/PaginationMeta" },
          },
        },
        Category: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            name: { type: "string", example: "Bolalar kiyimlari" },
            slug: { type: "string", example: "bolalar-kiyimlari" },
            icon: { type: "string", example: "baby" },
            productCount: { type: "integer", example: 12 },
          },
        },
        CategoryCreateRequest: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string", minLength: 2, maxLength: 80 },
            slug: {
              type: "string",
              pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
              example: "bolalar-kiyimlari",
            },
            icon: { type: "string", maxLength: 40, example: "baby" },
          },
        },
        CategoryUpdateRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            name: { type: "string", minLength: 2, maxLength: 80 },
            slug: {
              type: "string",
              pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
              example: "bolalar-kiyimlari",
            },
            icon: { type: "string", maxLength: 40, example: "baby" },
          },
        },
        CategoryResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: { $ref: "#/components/schemas/Category" },
          },
        },
        CategoryListResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/Category" },
            },
          },
        },
        FavoriteRequest: {
          type: "object",
          required: ["productId"],
          properties: {
            productId: { type: "integer", minimum: 1, example: 1 },
          },
        },
        FavoriteStateResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: {
              type: "string",
              example: "Product added to favorites.",
            },
            data: {
              type: "object",
              properties: {
                productId: { type: "integer", example: 1 },
                isLiked: { type: "boolean", example: true },
              },
            },
          },
        },
        CartProduct: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            name: { type: "string", example: "Futbolka va shim" },
            imageUrl: {
              type: "string",
              example: "https://images.uzum.uz/example/original.jpg",
            },
            categoryName: { type: "string", example: "Bolalar kiyimlari" },
            stock: { type: "integer", example: 99 },
          },
        },
        CartItem: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            productId: { type: "integer", example: 1 },
            quantity: { type: "integer", example: 2 },
            price: { type: "integer", example: 65000 },
            lineTotal: { type: "integer", example: 130000 },
            product: { $ref: "#/components/schemas/CartProduct" },
          },
        },
        Cart: {
          type: "object",
          properties: {
            items: {
              type: "array",
              items: { $ref: "#/components/schemas/CartItem" },
            },
            subtotal: { type: "integer", example: 130000 },
            deliveryFee: { type: "integer", example: 25000 },
            total: { type: "integer", example: 155000 },
          },
        },
        AddCartItemRequest: {
          type: "object",
          required: ["productId", "quantity"],
          properties: {
            productId: { type: "integer", minimum: 1, example: 1 },
            quantity: { type: "integer", minimum: 1, example: 2 },
          },
        },
        UpdateCartItemRequest: {
          type: "object",
          required: ["quantity"],
          properties: {
            quantity: { type: "integer", minimum: 1, example: 3 },
          },
        },
        CartResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: { $ref: "#/components/schemas/Cart" },
          },
        },
        DeleteCartItemResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Cart item deleted." },
            data: {
              type: "object",
              properties: {
                deletedItemId: { type: "integer", example: 1 },
                cart: { $ref: "#/components/schemas/Cart" },
              },
            },
          },
        },
        OrderItem: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            productId: { type: "integer", example: 1 },
            quantity: { type: "integer", example: 2 },
            price: { type: "integer", example: 65000 },
            lineTotal: { type: "integer", example: 130000 },
            product: { $ref: "#/components/schemas/CartProduct" },
          },
        },
        Order: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            orderNumber: { type: "string", example: "ORD-0001" },
            userId: { type: "integer", example: 1 },
            customerName: { type: "string", example: "Ali Valiyev" },
            phoneNumber: { type: "string", example: "+998901234567" },
            address: { type: "string", example: "Tashkent, Amir Temur 1" },
            paymentMethod: { type: "string", enum: ["cash", "card"], example: "cash" },
            status: {
              type: "string",
              enum: ["new", "confirmed", "delivering", "delivered", "cancelled"],
              example: "new",
            },
            items: {
              type: "array",
              items: { $ref: "#/components/schemas/OrderItem" },
            },
            subtotal: { type: "integer", example: 130000 },
            deliveryFee: { type: "integer", example: 25000 },
            total: { type: "integer", example: 155000 },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time", nullable: true },
          },
        },
        CreateOrderRequest: {
          type: "object",
          required: ["address", "paymentMethod"],
          properties: {
            address: { type: "string", minLength: 5, maxLength: 250 },
            paymentMethod: { type: "string", enum: ["cash", "card"] },
          },
        },
        UpdateOrderStatusRequest: {
          type: "object",
          required: ["status"],
          properties: {
            status: {
              type: "string",
              enum: ["new", "confirmed", "delivering", "delivered", "cancelled"],
            },
          },
        },
        OrderResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: { $ref: "#/components/schemas/Order" },
          },
        },
        OrderListResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/Order" },
            },
            meta: { $ref: "#/components/schemas/PaginationMeta" },
          },
        },
        OrderArrayResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/Order" },
            },
          },
        },
        Banner: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            brandName: { type: "string", example: "Online Market" },
            title: { type: "string", example: "Bolalar uchun chegirmalar" },
            description: {
              type: "string",
              example: "Bolalar kiyimlari arzon narxlarda",
            },
            imageUrl: {
              type: "string",
              example: "https://images.uzum.uz/example/original.jpg",
            },
            isActive: { type: "boolean", example: true },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time", nullable: true },
          },
        },
        BannerCreateRequest: {
          type: "object",
          required: ["brandName", "title", "imageUrl"],
          properties: {
            brandName: { type: "string", minLength: 2, maxLength: 80 },
            title: { type: "string", minLength: 2, maxLength: 120 },
            description: { type: "string", maxLength: 300 },
            imageUrl: { type: "string", format: "uri" },
            isActive: { type: "boolean" },
          },
        },
        BannerUpdateRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            brandName: { type: "string", minLength: 2, maxLength: 80 },
            title: { type: "string", minLength: 2, maxLength: 120 },
            description: { type: "string", maxLength: 300 },
            imageUrl: { type: "string", format: "uri" },
            isActive: { type: "boolean" },
          },
        },
        BannerResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: { $ref: "#/components/schemas/Banner" },
          },
        },
        BannerListResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/Banner" },
            },
          },
        },
        PublicSettings: {
          type: "object",
          properties: {
            shopName: { type: "string", example: "Online Market" },
            deliveryFee: { type: "integer", example: 25000 },
            freeDeliveryFrom: { type: "integer", example: 500000 },
            supportPhone: { type: "string", example: "+998972120038" },
          },
        },
        Settings: {
          allOf: [
            { $ref: "#/components/schemas/PublicSettings" },
            {
              type: "object",
              properties: {
                createdAt: { type: "string", format: "date-time" },
                updatedAt: {
                  type: "string",
                  format: "date-time",
                  nullable: true,
                },
              },
            },
          ],
        },
        SettingsUpdateRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            shopName: { type: "string", minLength: 2, maxLength: 80 },
            deliveryFee: { type: "integer", minimum: 0 },
            freeDeliveryFrom: { type: "integer", minimum: 0 },
            supportPhone: { type: "string", example: "+998972120038" },
          },
        },
        PublicSettingsResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: { $ref: "#/components/schemas/PublicSettings" },
          },
        },
        SettingsResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: { $ref: "#/components/schemas/Settings" },
          },
        },
        DashboardSummary: {
          type: "object",
          properties: {
            totalProducts: { type: "integer", example: 3 },
            totalOrders: { type: "integer", example: 12 },
            newOrders: { type: "integer", example: 4 },
            totalRevenue: { type: "integer", example: 1550000 },
          },
        },
        DashboardSummaryResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: { $ref: "#/components/schemas/DashboardSummary" },
          },
        },
        ChartItem: {
          type: "object",
          properties: {
            label: { type: "string", example: "Yangi" },
            value: { type: "integer", example: 5 },
          },
        },
        CategorySalesItem: {
          type: "object",
          properties: {
            categoryName: { type: "string", example: "Bolalar kiyimlari" },
            sold: { type: "integer", example: 24 },
          },
        },
        OrderStatusChartResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/ChartItem" },
            },
          },
        },
        CategorySalesChartResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Success" },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/CategorySalesItem" },
            },
          },
        },
        LikeStateResponse: {
          type: "object",
          properties: {
            ok: { type: "boolean", example: true },
            message: { type: "string", example: "Like added." },
            data: {
              type: "object",
              properties: {
                liked: { type: "boolean", example: true },
                isLiked: { type: "boolean", example: true },
              },
            },
          },
        },
      },
      responses: {
        ValidationError: {
          description: "Validation error.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        UnauthorizedError: {
          description: "Authentication failed.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        ForbiddenError: {
          description: "Insufficient permissions.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        NotFoundError: {
          description: "Resource not found.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        ConflictError: {
          description: "Resource conflict.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        RateLimitError: {
          description: "Rate limit exceeded.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
      },
    },
  },
  apis: ["./routes/*.js", "./docs/*.js"],
});
