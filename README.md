# Online Market Backend

Express.js asosidagi in-memory mock backend. API frontend contractiga mos:
`auth`, `categories`, `products`, `favorites`, `cart`, `orders`, `admin`,
`banners` va `settings` endpointlari bor.

## Setup

```bash
yarn install
yarn dev
```

Default `.env` bo'yicha server:

```txt
http://localhost:5000
```

Frontend uchun:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Response Format

Success:

```json
{
  "ok": true,
  "message": "Success",
  "data": {}
}
```

Pagination:

```json
{
  "ok": true,
  "data": [],
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 100,
    "totalPages": 9
  }
}
```

Error:

```json
{
  "ok": false,
  "message": "Request validation failed.",
  "errors": {
    "phoneNumber": ["Phone number must be in +998901234567 format."]
  }
}
```

## Auth

Register:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"firstName\":\"Ali\",\"lastName\":\"Valiyev\",\"phoneNumber\":\"+998901234567\",\"password\":\"Password123\"}"
```

Login:

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"phoneNumber\":\"+998901234567\",\"password\":\"Password123\"}"
```

Protected endpointlar:

```http
Authorization: Bearer <accessToken>
```

Admin test qilish uchun developmentda vaqtincha:

```env
ALLOW_ADMIN_REGISTRATION=true
```

So'ng register body ichida `"role":"admin"` yuborish mumkin.

## Main Endpoints

Public:

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `GET /api/categories`
- `GET /api/categories/:id`
- `GET /api/categories/:id/products`
- `GET /api/products`
- `GET /api/products/featured`
- `GET /api/products/:id`
- `GET /api/banners`
- `GET /api/settings/public`

User:

- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/favorites`
- `POST /api/favorites`
- `DELETE /api/favorites/:productId`
- `GET /api/cart`
- `POST /api/cart/items`
- `PATCH /api/cart/items/:itemId`
- `DELETE /api/cart/items/:itemId`
- `DELETE /api/cart`
- `POST /api/orders`
- `GET /api/orders/my`
- `GET /api/orders/:id`

Admin:

- `GET /api/admin/products`
- `POST /api/admin/products`
- `PATCH /api/admin/products/:id`
- `DELETE /api/admin/products/:id`
- `POST /api/admin/categories`
- `PATCH /api/admin/categories/:id`
- `DELETE /api/admin/categories/:id`
- `GET /api/admin/orders`
- `PATCH /api/admin/orders/:id/status`
- `GET /api/admin/dashboard/summary`
- `GET /api/admin/dashboard/order-status`
- `GET /api/admin/dashboard/category-sales`
- `GET /api/admin/dashboard/recent-orders`
- `GET /api/admin/banners`
- `POST /api/admin/banners`
- `PATCH /api/admin/banners/:id`
- `DELETE /api/admin/banners/:id`
- `GET /api/admin/settings`
- `PATCH /api/admin/settings`

## Notes

- Data `models/db.js` ichida in-memory saqlanadi va server restart bo'lsa o'chadi.
- Product create/update yangi fieldlarni qabul qiladi: `imageUrl`,
  `description`, `stock`, `categoryId`, `categoryName`.
- Eski frontend aliaslari ham qabul qilinadi: `img`, `decs`, `sanoq`,
  `categoryname`.
- `GET /api/products` query parametrlari: `search`, `categoryId`, `page`,
  `limit`, `sort`, `minPrice`, `maxPrice`.
