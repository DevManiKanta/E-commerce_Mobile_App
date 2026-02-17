# FashionHub - Replit Agent Guide

## Overview

FashionHub is a production-ready ecommerce mobile application (similar to Myntra) built with React Native and Expo. It features product browsing, categories, wishlist, shopping cart, user authentication, and a product detail experience. The app runs on iOS, Android, and web platforms via Expo's universal platform support.

The project follows a dual-architecture pattern: an **Expo/React Native frontend** for the mobile/web UI and an **Express.js backend server** for API endpoints and serving the production build. Currently, the backend is minimal (user storage only), with most product data served from static JSON on the client side.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (Expo / React Native)

- **Framework**: Expo SDK 54 with React Native 0.81, using the new architecture (`newArchEnabled: true`)
- **Routing**: expo-router with file-based routing. Tab navigation lives in `app/(tabs)/`, modal/push screens in `app/` root (auth, onboarding, search, product detail)
- **State Management**: React Context API with `useReducer` pattern (not plain useState). Three main contexts:
  - `AuthContext` — user authentication state, onboarding flag
  - `CartContext` — shopping cart items with quantity/size tracking
  - `WishlistContext` — saved/favorited products
- **Persistence**: All context state is persisted to `AsyncStorage` and rehydrated on app launch
- **Data Fetching**: `@tanstack/react-query` is set up with a query client (`lib/query-client.ts`) that targets the Express backend via `EXPO_PUBLIC_DOMAIN`. Currently product data comes from static `data/products.ts` rather than API calls
- **UI Libraries**: 
  - `react-native-reanimated` for animations
  - `react-native-gesture-handler` for gestures
  - `expo-image` for optimized image loading
  - `expo-haptics` for haptic feedback
  - `expo-linear-gradient` for gradient backgrounds
  - Poppins font family loaded via `@expo-google-fonts/poppins`
- **Styling**: Pure StyleSheet-based styling with a centralized color constants file (`constants/colors.ts`). No CSS-in-JS library
- **Components**: Shared components in `components/` — ProductCard (with animated press + wishlist toggle), ShimmerPlaceholder (loading skeletons), ErrorBoundary, KeyboardAwareScrollView

### Backend (Express.js)

- **Runtime**: Node.js with TypeScript, compiled via `tsx` in development and `esbuild` for production
- **Server**: Express 5 with CORS configured for Replit domains and localhost
- **Routes**: Defined in `server/routes.ts` — currently minimal, intended for `/api` prefixed endpoints
- **Storage**: Currently uses in-memory storage (`MemStorage` class in `server/storage.ts`). The interface `IStorage` is designed to be swapped for a database-backed implementation
- **Database Schema**: Drizzle ORM with PostgreSQL dialect. Schema in `shared/schema.ts` defines a `users` table with id, username, password. Uses `drizzle-zod` for validation schema generation
- **Database Config**: `drizzle.config.ts` expects `DATABASE_URL` environment variable. Use `npm run db:push` to push schema to database

### Build & Deployment

- **Development**: Two processes run concurrently — `expo:dev` (Metro bundler for mobile) and `server:dev` (Express API server)
- **Production**: `scripts/build.js` handles static web export from Expo, then the Express server serves the built files. Server is bundled via esbuild to `server_dist/`
- **Platform**: Designed to run on Replit with `REPLIT_DEV_DOMAIN` and `REPLIT_DOMAINS` environment variables for URL resolution

### Key Design Decisions

1. **Static product data instead of API**: Products are defined in `data/products.ts` with pagination simulation. This keeps the app functional without a full backend but is designed to be migrated to API calls using the existing react-query infrastructure
2. **Context + useReducer over Redux**: Lighter weight state management appropriate for the app's complexity. Each domain (auth, cart, wishlist) has its own context to avoid unnecessary re-renders
3. **Shared schema directory**: `shared/schema.ts` is accessible by both frontend and backend via the `@shared/*` path alias, ensuring type consistency
4. **File-based routing with expo-router**: Routes map directly to files in `app/` directory. Tab screens in `app/(tabs)/`, standalone screens at root level

## External Dependencies

### Database
- **PostgreSQL** via Drizzle ORM — schema defined in `shared/schema.ts`, config in `drizzle.config.ts`
- Requires `DATABASE_URL` environment variable
- Currently the server uses in-memory storage (`MemStorage`), but the Drizzle schema is ready for Postgres integration

### Key NPM Packages
- **expo** (~54.0.27) — Core framework
- **express** (^5.0.1) — Backend server
- **drizzle-orm** (^0.39.3) + **drizzle-zod** — ORM and validation
- **pg** (^8.16.3) — PostgreSQL client
- **@tanstack/react-query** (^5.83.0) — Server state management
- **react-native-reanimated** (~4.1.1) — Animations
- **@react-native-async-storage/async-storage** (2.2.0) — Local persistence

### External Services
- **Unsplash** — Product and banner images are loaded from Unsplash URLs (no API key needed, just direct image URLs)
- No payment gateway, push notification service, or analytics currently integrated

### Environment Variables
- `DATABASE_URL` — PostgreSQL connection string (required for db:push)
- `EXPO_PUBLIC_DOMAIN` — Domain for API requests from the mobile app
- `REPLIT_DEV_DOMAIN` — Replit development domain (auto-set by Replit)
- `REPLIT_DOMAINS` — Comma-separated list of Replit domains for CORS