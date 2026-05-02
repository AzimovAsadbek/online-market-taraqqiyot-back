const now = () => new Date().toISOString();

const categories = [
  {
    id: 1,
    name: "Bolalar kiyimlari",
    slug: "bolalar-kiyimlari",
    icon: "baby",
    createdAt: "2026-04-30T09:00:00.000Z",
    updatedAt: null,
  },
  {
    id: 2,
    name: "Ayollar kiyimlari",
    slug: "ayollar-kiyimlari",
    icon: "shirt",
    createdAt: "2026-04-30T09:00:00.000Z",
    updatedAt: null,
  },
  {
    id: 3,
    name: "Sport kiyimlari",
    slug: "sport-kiyimlari",
    icon: "dumbbell",
    createdAt: "2026-04-30T09:00:00.000Z",
    updatedAt: null,
  },
];

const products = [
  {
    id: 1,
    name: "Futbolka va shim",
    description: "Bolalar uchun bahorgi kiyim.",
    price: 65000,
    stock: 99,
    imageUrl: "https://images.uzum.uz/d2bblpd2lln4bo5djuag/original.jpg",
    images: ["https://images.uzum.uz/d2bblpd2lln4bo5djuag/original.jpg"],
    categoryId: 1,
    categoryName: "Bolalar kiyimlari",
    isActive: true,
    soldCount: 24,
    createdAt: "2026-04-30T09:00:00.000Z",
    updatedAt: null,
  },
  {
    id: 2,
    name: "Sport to'plami",
    description: "Kundalik foydalanish uchun qulay to'plam.",
    price: 85000,
    stock: 45,
    imageUrl: "https://images.uzum.uz/d2bblpd2lln4bo5djuag/original.jpg",
    images: ["https://images.uzum.uz/d2bblpd2lln4bo5djuag/original.jpg"],
    categoryId: 3,
    categoryName: "Sport kiyimlari",
    isActive: true,
    soldCount: 10,
    createdAt: "2026-04-29T09:00:00.000Z",
    updatedAt: null,
  },
  {
    id: 3,
    name: "Yengil ko'ylak",
    description: "Ayollar uchun kundalik ko'ylak.",
    price: 120000,
    stock: 31,
    imageUrl: "https://images.uzum.uz/d2bblpd2lln4bo5djuag/original.jpg",
    images: ["https://images.uzum.uz/d2bblpd2lln4bo5djuag/original.jpg"],
    categoryId: 2,
    categoryName: "Ayollar kiyimlari",
    isActive: true,
    soldCount: 30,
    createdAt: "2026-04-28T09:00:00.000Z",
    updatedAt: null,
  },
];

const users = [];
const favorites = {};
const carts = {};
const orders = [];
const refreshTokens = [];

const banners = [
  {
    id: 1,
    brandName: "Online Market",
    title: "Bolalar uchun chegirmalar",
    description: "Bolalar kiyimlari arzon narxlarda",
    imageUrl: "https://images.uzum.uz/d2bblpd2lln4bo5djuag/original.jpg",
    isActive: true,
    createdAt: "2026-04-30T09:00:00.000Z",
    updatedAt: null,
  },
];

const settings = {
  shopName: "Online Market",
  deliveryFee: 25000,
  freeDeliveryFrom: 500000,
  supportPhone: "+998972120038",
  createdAt: "2026-04-30T09:00:00.000Z",
  updatedAt: null,
};

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();
const normalizePhoneNumber = (phoneNumber) => String(phoneNumber || "").trim();

const maxId = (items) =>
  items.length > 0 ? Math.max(...items.map((item) => Number(item.id) || 0)) : 0;

export const db = {
  categories,
  products,
  users,
  favorites,
  likes: favorites,
  carts,
  orders,
  banners,
  settings,
  refreshTokens,

  getNextCategoryId() {
    return maxId(categories) + 1;
  },

  getNextProductId() {
    return maxId(products) + 1;
  },

  getNextUserId() {
    return maxId(users) + 1;
  },

  getNextCartItemId() {
    const items = Object.values(carts).flat();
    return maxId(items) + 1;
  },

  getNextOrderId() {
    return maxId(orders) + 1;
  },

  getNextBannerId() {
    return maxId(banners) + 1;
  },

  createUser({
    firstName,
    lastName,
    phoneNumber,
    passwordHash,
    role = "user",
    username,
    email,
  }) {
    const user = {
      id: this.getNextUserId(),
      firstName,
      lastName,
      phoneNumber: normalizePhoneNumber(phoneNumber),
      username: username || null,
      email: email ? normalizeEmail(email) : null,
      passwordHash,
      role,
      isActive: true,
      createdAt: now(),
      updatedAt: null,
      lastLoginAt: null,
    };

    users.push(user);
    favorites[user.id] = [];
    carts[user.id] = [];
    return user;
  },

  findUserById(id) {
    return users.find((user) => user.id === Number(id));
  },

  findUserByPhoneNumber(phoneNumber) {
    return users.find(
      (user) => user.phoneNumber === normalizePhoneNumber(phoneNumber),
    );
  },

  findUserByEmail(email) {
    return users.find((user) => user.email === normalizeEmail(email));
  },

  findUserByUsername(username) {
    return users.find((user) => user.username === username);
  },

  ensureFavorites(userId) {
    if (!favorites[userId]) {
      favorites[userId] = [];
    }
    return favorites[userId];
  },

  ensureCart(userId) {
    if (!carts[userId]) {
      carts[userId] = [];
    }
    return carts[userId];
  },

  addRefreshToken(token) {
    const record = {
      ...token,
      createdAt: now(),
      revokedAt: null,
      revokeReason: null,
      replacedByTokenId: null,
      reuseDetectedAt: null,
    };

    refreshTokens.push(record);
    return record;
  },

  findRefreshTokenByJti(jti) {
    return refreshTokens.find((token) => token.jti === jti);
  },

  findRefreshTokenByHash(tokenHash) {
    return refreshTokens.find((token) => token.tokenHash === tokenHash);
  },

  revokeRefreshToken(jti, reason = "revoked", replacedByTokenId = null) {
    const token = this.findRefreshTokenByJti(jti);
    if (!token || token.revokedAt) return token;

    token.revokedAt = now();
    token.revokeReason = reason;
    token.replacedByTokenId = replacedByTokenId;
    return token;
  },

  markRefreshTokenReuse(jti) {
    const token = this.findRefreshTokenByJti(jti);
    if (token) {
      token.reuseDetectedAt = now();
    }
    return token;
  },

  revokeRefreshTokenFamily(userId, familyId, reason = "family_revoked") {
    refreshTokens
      .filter(
        (token) =>
          token.userId === Number(userId) &&
          token.familyId === familyId &&
          !token.revokedAt,
      )
      .forEach((token) => {
        token.revokedAt = now();
        token.revokeReason = reason;
      });
  },

  revokeAllUserRefreshTokens(userId, reason = "user_revoked") {
    refreshTokens
      .filter((token) => token.userId === Number(userId) && !token.revokedAt)
      .forEach((token) => {
        token.revokedAt = now();
        token.revokeReason = reason;
      });
  },
};

export const getTimestamp = now;
