# XStore Weaver

**Weave your X influence into shoppable storefronts instantly.**

XStore Weaver is a web application that automatically generates shoppable storefronts for X (Twitter) users by analyzing their most-liked posts and comments, then extracting and listing sellable items or services.

## 🚀 Features

### Core Features

- **AI-Powered Product Discovery & Listing**: Scans a user's top X posts and comments to identify potential products or services mentioned or implied. Uses AI to generate product titles, descriptions, and suggested pricing based on context.

- **One-Click Storefront Deployment**: Generates a fully functional, mobile-responsive, and shareable online storefront linked to the user's X persona, populated with the AI-identified products.

- **Integrated Payment Processing**: Seamlessly integrates with Stripe and/or Turnkey/Alchemy for both fiat and cryptocurrency payments. Customers can purchase directly from the storefront.

- **Performance Analytics Dashboard**: Provides users with insights into their storefront's traffic, sales, revenue, and which of their X posts are driving the most engagement and conversions.

## 🛠 Tech Stack

### Frontend
- **React 18** - Modern React with hooks and functional components
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Lucide React** - Beautiful icons

### Backend & Services
- **Supabase** - Backend-as-a-Service for authentication, database, and real-time features
- **PostgreSQL** - Robust relational database with Row Level Security
- **X API** - For fetching user tweets and profile data
- **OpenAI API** - AI-powered product discovery and content generation

### Payments & Web3
- **Stripe** - Fiat payment processing
- **Turnkey** - Crypto wallet management and payments
- **Base Network** - Layer 2 blockchain for crypto transactions

### Storage & Deployment
- **Pinata/IPFS** - Decentralized storage for storefront assets
- **Vercel/Netlify** - Frontend deployment

## 📋 Prerequisites

Before running this application, make sure you have:

- Node.js 18+ installed
- npm or yarn package manager
- API keys for the following services:
  - Supabase project
  - X API (Twitter API v2)
  - OpenAI API
  - Stripe
  - Turnkey
  - Pinata

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/vistara-apps/-app-development-6933.git
cd -app-development-6933
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory with the following variables:

```env
# Supabase Configuration
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key

# X API Configuration
REACT_APP_X_CLIENT_ID=your_x_client_id
REACT_APP_X_CLIENT_SECRET=your_x_client_secret
REACT_APP_X_REDIRECT_URI=http://localhost:3000/auth/callback

# OpenAI Configuration
REACT_APP_OPENAI_API_KEY=your_openai_api_key

# Stripe Configuration
REACT_APP_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key

# Turnkey Configuration
REACT_APP_TURNKEY_API_KEY=your_turnkey_api_key
REACT_APP_TURNKEY_ORGANIZATION_ID=your_turnkey_org_id

# Pinata Configuration
REACT_APP_PINATA_API_KEY=your_pinata_api_key
REACT_APP_PINATA_SECRET_KEY=your_pinata_secret_key
```

### 4. Database Setup

1. Create a new Supabase project
2. Run the SQL schema from `database/schema.sql` in your Supabase SQL editor
3. Enable Row Level Security (RLS) on all tables
4. Configure authentication providers (enable Email and OAuth if needed)

### 5. Start the development server

```bash
npm start
```

The application will be available at `http://localhost:3000`.

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ErrorBoundary.jsx
│   ├── Header.jsx
│   ├── ProductCard.jsx
│   └── ProductDiscovery.jsx
├── contexts/           # React contexts
│   └── AuthContext.jsx
├── hooks/              # Custom React hooks
│   ├── useProducts.js
│   └── useStorefronts.js
├── pages/              # Page components
│   ├── Analytics.jsx
│   ├── Dashboard.jsx
│   ├── Home.jsx
│   └── Storefront.jsx
├── services/           # API service layers
│   ├── api.js
│   ├── openaiService.js
│   ├── paymentService.js
│   ├── pinataService.js
│   ├── supabaseService.js
│   └── xApi.js
├── styles/             # CSS files
│   └── index.css
├── App.jsx             # Main app component
└── index.js            # Entry point
```

## 🔧 Configuration

### X API Setup
1. Create a Twitter Developer account
2. Create a new app in the Twitter Developer Portal
3. Enable OAuth 2.0 with PKCE
4. Set the redirect URI to your application URL + `/auth/callback`
5. Copy the Client ID and Client Secret to your `.env` file

### Supabase Setup
1. Create a new Supabase project
2. Go to Settings > API to get your URL and anon key
3. Run the database schema from `database/schema.sql`
4. Configure RLS policies for security

### OpenAI Setup
1. Create an OpenAI account
2. Generate an API key from the OpenAI dashboard
3. Add the key to your `.env` file

### Stripe Setup
1. Create a Stripe account
2. Get your publishable and secret keys from the Stripe dashboard
3. Configure webhooks for payment confirmations

### Turnkey Setup
1. Create a Turnkey account
2. Set up your organization
3. Get your API key and organization ID

## 🚀 Deployment

### Frontend Deployment (Vercel)

1. Connect your GitHub repository to Vercel
2. Add all environment variables in the Vercel dashboard
3. Deploy the application

### Database Migration

The database schema is automatically applied when you run the SQL in your Supabase project. For production:

1. Ensure all environment variables are set
2. Run any pending migrations
3. Verify RLS policies are active

## 🔒 Security

- All API keys are stored as environment variables
- Database access is protected by Row Level Security (RLS)
- User authentication is handled by Supabase Auth
- Payment data is processed securely through Stripe
- Crypto transactions use Turnkey's secure wallet infrastructure

## 📊 Analytics

The application tracks:
- Storefront views and visits
- Product clicks and conversions
- Sales and revenue metrics
- X post performance correlation
- User engagement patterns

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@xstoreweaver.com or join our Discord community.

## 🗺 Roadmap

- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] Advanced AI product recommendations
- [ ] Integration with more social platforms
- [ ] Advanced storefront customization
- [ ] Bulk product import/export
- [ ] Advanced payment options (PayPal, Apple Pay, etc.)

---

Built with ❤️ by the XStore Weaver team
