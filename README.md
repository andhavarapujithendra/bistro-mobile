# 📱 Bistro Mobile

> Premium AI-powered restaurant ordering app built with Expo (React Native).

[![Expo](https://img.shields.io/badge/Expo-SDK%2051-black)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.74-blue)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://typescriptlang.org)
[![License](https://img.shields.io/badge/license-MIT-orange)](LICENSE)

---

## 🚀 Features

- **File-based Routing** — Expo Router (Next.js-style) with auth guards
- **AI Chat Interface** — Conversational order management ("Add 2 burgers, remove pasta")
- **Persistent Cart** — Zustand store with AsyncStorage hydration
- **JWT Auth** — Auto-refresh on 401 with Axios interceptors
- **Animated UI** — Smooth transitions and micro-interactions throughout
- **Type-Safe** — End-to-end TypeScript

---

## 📁 Project Structure

```
bistro-mobile/
├── app/
│   ├── _layout.tsx            # Root layout (auth guard)
│   ├── index.tsx              # Splash / redirect
│   ├── (auth)/
│   │   ├── _layout.tsx        # Auth stack
│   │   ├── login.tsx          # Login screen
│   │   └── register.tsx       # Registration screen
│   └── (main)/
│       ├── _layout.tsx        # Tab bar layout
│       ├── index.tsx          # Menu screen
│       ├── cart.tsx           # Shopping cart
│       ├── orders.tsx         # Order history
│       └── profile.tsx        # User profile
├── components/
│   ├── MenuItemCard.tsx       # Menu item preview card
│   ├── CartItemRow.tsx        # Cart line item
│   ├── OrderCard.tsx          # Order summary
│   ├── AIChatModal.tsx        # AI assistant modal
│   └── LoadingSpinner.tsx
├── store/
│   ├── index.ts               # Zustand stores (auth + cart)
│   └── types.ts               # TypeScript interfaces
├── lib/
│   ├── apiClient.ts           # Axios with token refresh interceptor
│   ├── validators.ts          # Email & password validation
│   └── constants.ts           # API endpoints, theme colors
├── IMPLEMENTATION_GUIDE.md    # Full technical guide
├── app.json                   # Expo configuration
└── package.json
```

---

## ⚡ Quick Start

### Prerequisites

- Node.js v18+
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your phone (for testing)

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/bistro-mobile.git
cd bistro-mobile
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
EXPO_PUBLIC_API_URL=http://localhost:3000
```

> **Note:** Use your machine's local IP (e.g., `http://192.168.1.10:3000`) when testing on a physical device, not `localhost`.

### 3. Start Development Server

```bash
npx expo start
```

- **iOS Simulator**: Press `i`
- **Android Emulator**: Press `a`
- **Physical Device**: Scan the QR code with Expo Go

---

## 🏗️ Architecture

### State Management (Zustand)

```typescript
// Auth store — tokens + user info
const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      login: async (email, password) => { ... },
      logout: () => set({ user: null, ... }),
    }),
    { name: 'auth-storage', storage: createJSONStorage(() => AsyncStorage) }
  )
);

// Cart store — items + totals
const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => { ... },
      removeItem: (id) => { ... },
      total: () => get().items.reduce((sum, i) => sum + i.price * i.qty, 0),
    }),
    { name: 'cart-storage', storage: createJSONStorage(() => AsyncStorage) }
  )
);
```

### API Client (Auto-Refresh)

```typescript
// lib/apiClient.ts — Axios interceptor handles 401s automatically
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const newToken = await refreshAccessToken();
      error.config.headers.Authorization = `Bearer ${newToken}`;
      return api(error.config); // Retry original request
    }
    return Promise.reject(error);
  }
);
```

### Routing Structure

```
app/
├── _layout.tsx        → Checks auth state, redirects accordingly
├── (auth)/            → Public routes (no token required)
│   ├── login.tsx
│   └── register.tsx
└── (main)/            → Protected routes (requires valid token)
    ├── index.tsx      → Menu
    ├── cart.tsx
    ├── orders.tsx
    └── profile.tsx
```

---

## 🧪 Testing

```bash
# Unit tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

---

## 📦 Build & Publish (EAS)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure builds
eas build:configure

# Build for Android (APK for testing)
eas build --platform android --profile preview

# Build for iOS (requires Apple developer account)
eas build --platform ios --profile preview

# Submit to stores
eas submit --platform android
eas submit --platform ios
```

---

## 🔗 Related

- **Backend API**: [bistro-backend](https://github.com/YOUR_USERNAME/bistro-backend)

---

## 📖 Full Documentation

See [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md) for:
- Complete system architecture
- Database schema
- AI integration details
- Week-by-week development checklist
- Deployment strategy
- Troubleshooting & FAQs

---

## 📄 License

MIT — see [LICENSE](LICENSE)
