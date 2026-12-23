# GreenBasket – Smart Grocery Marketplace & Delivery System

GreenBasket is a modern, full-stack grocery marketplace designed to make online grocery shopping simple, convenient, and efficient. Customers can browse products, manage their shopping carts, place orders, make secure payments, and track deliveries. The platform also provides dedicated dashboards for Store Managers and Administrators to manage products, orders, customers, and marketplace operations.

## Live Demo

- **Live Website:** https://greenbasket-client-phi.vercel.app
- **Frontend Repository:** https://github.com/akib511/greenbasket-client
- **Backend Repository:** https://github.com/akib511/greenbasket-server

## Features

### Customer Features
- Browse grocery products and categories.
- Search and filter products.
- View detailed product information.
- Add products to the shopping cart.
- Manage cart quantities and items.
- Add products to the wishlist.
- Place grocery orders.
- Complete payments using Stripe.
- View order history and order details.
- Track order and delivery status.
- Submit product reviews.
- Manage personal profiles.
- Receive real-time-style notifications.

### Store Manager Features
- Manager dashboard with business insights.
- Add, update, and manage grocery products.
- Manage product availability and inventory.
- View and manage customer orders.
- Update order statuses.
- Receive order notifications.
- Manage personal profile information.

### Admin Features
- Admin dashboard with marketplace analytics.
- Manage customers and store managers.
- Manage product categories.
- Manage all marketplace products.
- Manage stores and deliveries.
- Monitor and manage customer orders.
- View transactions and payment information.
- Manage platform settings.
- Receive administrative notifications.

## Technology Stack

### Frontend
- Next.js 16
- React
- TypeScript
- Tailwind CSS
- Shadcn UI
- Lucide React

### Authentication
- Better Auth
- Google OAuth
- JWT Authentication

### Payment Integration
- Stripe

### Backend & Database
- Node.js
- Express.js
- MongoDB

### Development Tools
- Git
- GitHub
- VS Code
- npm

## Project Structure

```text
greenbasket-client/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── admin/
│   │   ├── customer/
│   │   ├── manager/
│   │   ├── login/
│   │   ├── cart/
│   │   ├── checkout/
│   │   └── api/
│   │
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── types/
│   └── ...
│
├── .env
├── next.config.ts
├── package.json
└── README.md
```

## Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js (LTS version recommended)
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/akib511/greenbasket-client.git
```

### 2. Navigate to the Project Directory

```bash
cd greenbasket-client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory.

```env
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000

NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

**Important:** Replace the example values with your actual configuration. Never commit your `.env` file or expose secret credentials publicly.

### 5. Run the Development Server

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the production application |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint checks |

## Authentication & Security

GreenBasket uses Better Auth for authentication and supports Google OAuth sign-in.

The application uses role-based access control with three user roles:

- Customer
- Manager
- Admin

Protected features and dashboards are accessible according to the authenticated user's role.

JWT-based authentication is used for secure communication with the backend API.

## Payment Integration

Stripe is integrated to handle online payments.

The application supports Stripe-based checkout and payment processing through the backend server.

## Deployment

The frontend application is deployed on Vercel.

For production deployment, configure the required environment variables in the Vercel project settings.

Make sure to configure:

- Production application URL.
- Backend API URL.
- Better Auth production URL and secret.
- Google OAuth production redirect URI.
- Stripe publishable key.

## Future Improvements

- Enhanced product recommendation system.
- Advanced analytics and reporting.
- Improved delivery tracking.
- Additional marketplace features.
- Further performance and security improvements.

## Author

**Md Shaharia Hossen**

Junior Full Stack Developer | Web Developer

- **GitHub:** https://github.com/akib511
- **Portfolio:** https://portfolio-six-eta-7fmsw8n5pz.vercel.app
- **LinkedIn:** https://www.linkedin.com/in/shahariar-hossen-akib/

---

⭐ If you find this project interesting, consider giving it a star!