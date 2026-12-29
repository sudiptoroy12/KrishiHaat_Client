# 🌱 KrishiHaat — Farm-to-Home Harvest Pre-Order Platform

KrishiHaat is a full-stack farm-to-home marketplace that connects farmers directly with buyers. Customers can explore upcoming harvests, reserve fresh agricultural products before harvest, and pay fair farm-gate prices without unnecessary middlemen.

## 🔗 Live Demo & Repositories

| Resource | Link |
|---|---|
| **Live Client** | https://krishi-haat-client-xi.vercel.app/ |
| **Backend API** | https://krishi-haat-server-henna.vercel.app/ |
| **Client Repository** | https://github.com/sudiptoroy12/KrishiHaat_Client |
| **Server Repository** | https://github.com/sudiptoroy12/KrishiHaat_Server |

## ✨ Key Features

### 🛒 Public Marketplace
- Modern homepage with featured harvest batches and animated sections.
- Browse available harvest batches.
- Search batches by title and crop name.
- Filter by category and district.
- Sort by price and harvest date.
- Server-side pagination.
- Detailed batch pages with pricing, available stock, harvest dates, and pre-order information.

### 🔐 Authentication & Authorization
- Email and password authentication using Better Auth.
- Google sign-in integration.
- Buyer and operator registration.
- Role-based access control for buyers, operators, and administrators.
- JWT-based API authentication.
- Operator verification and pending approval workflow.
- Demo login buttons for Admin, Operator, and Buyer using existing accounts and backend-controlled credentials.

### 👨‍🌾 Buyer Dashboard
- Account overview and dashboard statistics.
- View personal orders and order statuses.
- Track payment history.
- Manage profile information.
- Update profile photo, phone number, district, and address.

### 🌾 Operator Dashboard
- Create, edit, and manage harvest batches.
- Upload crop and batch images through ImgBB.
- Manage batch availability and status.
- View buyers and orders for individual batches.
- Monitor sales and revenue statistics.
- Pending verification screen for unapproved operators.

### 🛡️ Admin Dashboard
- Platform overview and statistics.
- Verify and manage operators.
- Manage crops.
- Monitor and manage harvest batches.
- View users and transactions.
- Monitor payment records and refunds.

### 💳 Stripe Checkout
- Secure Stripe Checkout integration.
- Server-side order total calculation.
- Payment verification through Stripe webhooks.
- Atomic inventory updates to prevent overselling.
- Duplicate webhook protection.
- Payment success, failure, and cancellation pages.
- Payment status verified by the backend rather than trusted from the frontend.

### 🤖 AI Harvest Assistant
- Dedicated AI chat page at `/ai`.
- Powered by Google's Gemini through the backend.
- Provides answers using live crop and harvest batch information.
- Authenticated backend API integration.
- API key remains on the server and is never exposed to the browser.

### 👤 Profile Management
- Update personal information.
- Upload and update profile photos.
- Manage contact details and delivery addresses.
- Operator farm information management.
- Navbar updates immediately after profile changes.

### 🎨 UI & User Experience
- Premium Espresso + Pistachio theme.
- Light and dark mode.
- Responsive desktop and mobile layouts.
- Framer Motion animations.
- Reduced-motion accessibility support.
- Smooth transitions and interactive components.
- Sonner toast notifications.
- Loading states, empty states, and error handling.

## 🧰 Technology Stack

| Layer | Technologies |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| UI Library | React 19 |
| Styling | Tailwind CSS 4 |
| Authentication | Better Auth |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Payments | Stripe Checkout |
| AI Integration | Google Gemini API |
| Image Uploads | ImgBB |
| Animations | Framer Motion |
| Icons | Lucide React |
| Theme Management | next-themes |
| Notifications | Sonner |
| Deployment | Vercel |

## 🚀 Client Installation & Setup

### Prerequisites

- Node.js 20+
- npm
- Git
- KrishiHaat backend API running locally or deployed.

### 1. Clone the repository

```bash
git clone https://github.com/sudiptoroy12/KrishiHaat_Client.git
```

### 2. Navigate to the project

```bash
cd KrishiHaat_Client
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the client root directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000/api/auth
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
```

For production, configure the deployed backend API URL and the appropriate Google OAuth client ID.

### 5. Start the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## ⚙️ Environment Variables

The client uses the following environment variables:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Better Auth base URL |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth client ID (optional) |

**Security:** Never put Gemini API keys, Stripe secret keys, JWT secrets, database credentials, or other private credentials in the client environment. Keep them in the backend environment.

For backend setup and configuration, see the [KrishiHaat Server Repository](https://github.com/sudiptoroy12/KrishiHaat_Server).

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Run TypeScript type checking |
| `npm run verify:contrast` | Verify theme color contrast |

## 📁 Project Structure

```text
src/
├── app/
│   ├── (public)/
│   │   ├── page.tsx
│   │   ├── batches/
│   │   ├── login/
│   │   ├── register/
│   │   ├── ai/
│   │   └── payment/
│   │
│   └── dashboard/
│       ├── user/
│       ├── operator/
│       ├── admin/
│       └── profile/
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── auth/
│   ├── dashboard/
│   └── sections/
│
├── lib/
│   ├── api.ts
│   ├── auth.ts
│   └── utils.ts
│
└── types/

public/
├── images/
└── ...
```

## 🧪 Quality Checks

Run these checks before submitting changes:

```bash
npx tsc --noEmit
npm run lint
npm run verify:contrast
npm run build
```

The backend also includes automated tests for authentication, authorization, batch management, payments, and demo login.

## 🌐 Deployment

The frontend is deployed on Vercel.

**Production Client:**  
https://krishi-haat-client-xi.vercel.app/

**Production Backend:**  
https://krishi-haat-server-henna.vercel.app/

### Deployment Notes

- Configure the client environment variables in Vercel.
- Set `NEXT_PUBLIC_API_URL` to the production backend API URL.
- Configure the backend CORS allowlist with the deployed frontend origin.
- Configure Google OAuth with the deployed frontend origin.
- Keep all private API keys and authentication secrets in backend environment variables.
- Redeploy the frontend after changing `NEXT_PUBLIC_*` variables because Next.js embeds them during the build.

## 🔒 Demo Login Configuration

KrishiHaat supports three demo roles:

- Admin
- Operator
- Buyer

Demo login is handled by the backend through the existing authentication system.

The backend controls demo account credentials through environment variables. Demo login must be enabled and configured on the backend before the buttons can authenticate successfully.

Never commit demo passwords or private environment variables to GitHub.

## 🌱 Project Vision

KrishiHaat aims to make agricultural commerce more transparent by connecting farmers directly with consumers.

By allowing buyers to pre-order upcoming harvests, the platform supports fairer farm-gate pricing, better harvest planning, and access to fresh agricultural products.

**KrishiHaat — From Farm to Your Home.**

---

**Developed as a Full Stack MERN project using Next.js, Express.js, MongoDB, and modern web technologies.**