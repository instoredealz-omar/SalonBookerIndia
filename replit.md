# BeautifyGo - Beauty Salon Booking Platform

## Overview

BeautifyGo is a full-stack beauty salon discovery and booking marketplace built for the Indian market. The application connects customers with beauty salons, spas, and dermatology clinics, enabling real-time appointment booking, reviews, and vendor management.

The platform supports three user roles:
- **Customers**: Browse salons, book appointments, leave reviews
- **Vendors**: Manage services, bookings, and business profiles
- **Admins**: Oversee platform operations, vendor approvals, and promotional content

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Technology Stack

**Frontend**
- React 18+ with TypeScript
- Vite as build tool and dev server
- Wouter for client-side routing
- TanStack Query (React Query) for server state management
- Shadcn UI component library with Radix UI primitives
- Tailwind CSS for styling with custom theme ("Soft Luxury" design system)
- React Big Calendar for vendor scheduling views

**Backend**
- Express.js server with TypeScript
- Session-based authentication using express-session
- PostgreSQL database via Neon serverless
- Drizzle ORM for database operations
- bcrypt for password hashing
- WebSocket support via 'ws' library

**Database**
- PostgreSQL (Neon serverless platform)
- Schema defined in TypeScript using Drizzle ORM
- Session storage using connect-pg-simple
- Migrations managed via Drizzle Kit

### Project Structure

The application follows a monorepo structure with clear separation of concerns:

```
/client          # Frontend React application
  /src
    /pages       # Route components (home, bookings, vendor dashboard, etc.)
    /components  # Reusable UI components
    /lib         # Utilities, API client, mock data
    /hooks       # Custom React hooks
/server          # Backend Express application
  routes.ts      # API endpoint definitions
  storage.ts     # Database abstraction layer
  db.ts          # Database connection
  session.ts     # Session configuration
/shared          # Code shared between client and server
  schema.ts      # Database schema and Zod validators
```

### Authentication & Authorization

**Session Management**
- Express sessions stored in PostgreSQL via connect-pg-simple
- Session cookies with 30-day expiration
- HttpOnly cookies for security
- Role-based access control (customer, vendor, admin)

**Security Decisions**
- Passwords hashed with bcrypt (10 rounds)
- CSRF protection via session tokens
- Secure cookies enabled in production
- No JWT tokens - sessions provide sufficient security for this use case

### Data Model

**Core Entities**
1. **Users**: Base authentication and profile (username, password, email, role)
2. **Vendors**: Salon/spa business profiles linked to user accounts
3. **Services**: Individual offerings (haircut, facial, etc.) with pricing and duration
4. **Bookings**: Appointment records linking customers, vendors, and services
5. **Reviews**: Customer feedback with ratings
6. **Banners**: Admin-managed promotional content

**Key Relationships**
- Users → Vendors (one-to-one for vendor role)
- Vendors → Services (one-to-many)
- Bookings reference Users (customer), Vendors, and Services
- Reviews link Users to Vendors

**Design Rationale**
- UUID primary keys for better scalability and security
- Enums for constrained values (user roles, booking status)
- Prices stored in smallest currency unit (paise) to avoid floating-point issues
- Timestamps for audit trails
- Cascade deletes maintain referential integrity

### API Architecture

**RESTful Endpoints** (defined in `/server/routes.ts`)
- `/api/auth/*` - Registration, login, logout
- `/api/vendors/*` - Vendor CRUD operations
- `/api/services/*` - Service management
- `/api/bookings/*` - Appointment booking and management
- `/api/reviews/*` - Review submission and retrieval
- `/api/banners/*` - Admin banner management

**Data Layer Abstraction**
The `storage.ts` interface provides a clean abstraction over database operations, making it easy to:
- Mock data for testing
- Swap database implementations
- Implement caching strategies
- Add query optimization

### Frontend State Management

**Server State (TanStack Query)**
- All API data fetching managed via React Query
- Automatic caching and background refetching disabled (staleTime: Infinity)
- Query keys follow REST-like patterns: `['api', 'vendors']`
- Centralized API client in `/client/src/lib/api.ts`

**Local State**
- React hooks (useState, useReducer) for component-level state
- Form state managed by react-hook-form with Zod validation
- No global state management needed given server-centric architecture

### UI/UX Design System

**Theme: "Soft Luxury"**
- Primary: Soft Rose Gold/Blush tones
- Secondary: Sage Green accents
- Background: Warm White/Cream
- Typography: DM Sans (body), Playfair Display (headings)

**Component Library**
- Shadcn UI provides the foundation (Radix UI + Tailwind)
- Custom styling via CSS variables
- Responsive design with mobile-first approach
- Accessible by default (ARIA attributes, keyboard navigation)

**Design Decisions**
- Card-based layouts for content discovery
- Minimal navigation to reduce cognitive load
- Prominent CTAs for booking actions
- Image-heavy design to showcase salon aesthetics

### Build & Deployment

**Development**
- Concurrent dev servers: Vite (port 5000) for frontend, tsx for backend
- Hot module replacement via Vite
- TypeScript type checking without emit

**Production Build**
- Frontend: Vite builds to `/dist/public`
- Backend: esbuild bundles server code to `/dist/index.cjs`
- Selective bundling of server dependencies (allowlist approach) to reduce cold start times
- Static file serving from Express in production

**Environment Variables**
- `DATABASE_URL`: PostgreSQL connection string (required)
- `SESSION_SECRET`: Session encryption key
- `NODE_ENV`: Environment flag (development/production)

### Deployment Considerations

**Replit-Specific Optimizations**
- Custom Vite plugin for meta tag updates (`vite-plugin-meta-images.ts`)
- Runtime error overlay in development
- Cartographer and dev banner plugins for Replit IDE integration
- WebSocket constructor override for Neon serverless compatibility

### Mobile & PWA Support

**Progressive Web App (PWA)**
- Web manifest (`manifest.webmanifest`) for installable app experience on iOS/Android
- Multiple icon sizes (72x72 to 512x512) for all device resolutions
- Service worker (`sw.js`) for offline caching and faster loading
- Stale-while-revalidate caching strategy for API responses

**Mobile Meta Tags**
- Apple mobile web app capable meta tags for full-screen mode
- Theme color matching app branding (#e8b4b8 - rose gold)
- Viewport with proper touch support and safe area coverage
- Status bar styling for iOS home screen apps

**Mobile UX Features**
- Bottom navigation bar with touch-friendly 44px touch targets
- Safe area inset support for notched phones (iPhone X+)
- Active state feedback with scale animations
- Responsive hero section (500px mobile, 600px desktop)
- Optimized category grid (3 columns mobile, 6 columns desktop)
- Mobile-first form inputs with 16px font size to prevent zoom on iOS

**Responsive Breakpoints**
- Mobile: < 640px (sm breakpoint)
- Tablet: 768px (md breakpoint)
- Desktop: 1024px+ (lg breakpoint)

## External Dependencies

### Database
- **Neon Serverless PostgreSQL**: Primary data store
  - Serverless architecture for automatic scaling
  - WebSocket-based connection pooling
  - Compatible with standard PostgreSQL clients

### Third-Party Services
- **Drizzle ORM**: Type-safe database queries and migrations
- **Shadcn UI**: Pre-built accessible components
- **Radix UI**: Headless component primitives
- **TanStack Query**: Server state synchronization
- **React Big Calendar**: Calendar view for vendor booking management

### Build Tools
- **Vite**: Frontend build tool and dev server
- **esbuild**: Server-side bundler for production
- **TypeScript**: Type safety across the entire stack
- **Tailwind CSS**: Utility-first styling

### Authentication & Security
- **bcrypt**: Password hashing
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

### Validation
- **Zod**: Runtime type validation for API requests and database schemas
- **drizzle-zod**: Automatic Zod schema generation from Drizzle schemas
- **@hookform/resolvers**: Form validation integration