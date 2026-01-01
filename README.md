# FarmersMarket

A Next.js web application that connects local farmers with customers through an interactive map interface.

## Features

### For Sellers
- Create a seller account with business information
- Set your location on a map (using geolocation or manual coordinates)
- Manage your product inventory with prices and descriptions
- Update your business profile and location anytime
- Mark products as in-stock or out-of-stock

### For Customers
- Browse all sellers on an interactive map
- Click on map markers to view seller details and products
- See product listings with prices and availability
- Find local farmers and fresh produce near you

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite with Prisma ORM
- **Authentication**: NextAuth.js v5 (beta)
- **Maps**: React Leaflet with OpenStreetMap
- **Password Hashing**: bcryptjs

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Set up the database:
```bash
npx prisma generate
npx prisma migrate dev
```

4. Create a `.env` file in the root directory:
```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="your-secret-key-change-this-in-production"
NEXTAUTH_URL="http://localhost:3000"
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Registering as a Seller

1. Click "Register" in the top navigation
2. Fill out your personal information
3. Select "Seller" as your account type
4. Enter your business details (name, description, address)
5. Use "Use My Location" button or manually enter coordinates
6. Complete registration

### Adding Products (Sellers)

1. Log in to your seller account
2. Navigate to "My Dashboard"
3. Click "Add Product"
4. Fill in product details (name, price, unit, category, description)
5. Save the product

### Browsing as a Customer

1. Visit the home page
2. View the interactive map showing all seller locations
3. Click on a map marker to see seller details
4. Browse available products in the sidebar

## Database Schema

- **User**: Stores user accounts with email, password, and role (CUSTOMER/SELLER)
- **Seller**: Extended profile for sellers with business info and location
- **Product**: Product listings linked to sellers

## Development

### Running Database Migrations

```bash
npx prisma migrate dev --name migration_name
```

### Generating Prisma Client

```bash
npx prisma generate
```

### Database Studio

To view and edit your database:
```bash
npx prisma studio
```

## Future Enhancements

- Image upload for products
- Search and filter functionality
- Shopping cart and order management
- Reviews and ratings
- Email notifications
- Payment integration
- Advanced map filtering
