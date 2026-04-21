# Ankpal - Advanced Inventory Management System

A premium full-stack inventory management system designed for high-efficiency tracking of products, real-time stock levels, and categorized Sales/Purchase invoicing with role-based access control.

## Video link : https://www.awesomescreenshot.com/video/51492430?key=c1a692fa7bf0371fc671d60a5b77a3ee 

## 🚀 Key Improvements & Features

- **Sales & Purchase Modules**: Separated monolithic "Orders" into specialized Sales and Purchase modules with distinct invoicing and tracking.
- **Premium UI/UX**:
    - **Custom Design System**: Modern indigo-themed UI with glassmorphism details and consistent branding.
    - **Interactive Pill Filters**: Instant filtering for statuses and categories.
    - **Custom Premium Dropdowns**: Custom-built, animated selection menus that bypass browser defaults for a "next-gen" feel.
    - **Invoicing System**: Professional "Invoice No." tracking for all transactions.
- **Global Currency System**: Standardized to **INR (₹)** across the entire platform.
- **Enhanced Security**:
    - **Zero-Storage Auth**: Sensitive data removed from `sessionStorage` in favor of memory-safe storage and HttpOnly cookies.
    - **Validation & Refinement**: Integer-based migration for optimized database performance and sequence-safe ID management.
- **Real-time Performance**: Optimized API calls and reactive state management via Pinia and NestJS.

## 🛠 Tech Stack

| Layer      | Technology                                       |
|------------|--------------------------------------------------|
| **Backend**    | NestJS (TypeScript), Sequelize ORM, PostgreSQL   |
| **Frontend**   | Vue 3 (Composition API), Vite, Tailwind CSS, Pinia |
| **Auth**       | JWT (Access + Refresh Rotation with HttpOnly Cookies) |
| **Styling**    | Premium Vanilla CSS & Tailwind Utility Classes    |
| **API Docs**   | Swagger / OpenAPI (Integrated)                   |

## 🏁 Prerequisites

- **Node.js**: >= 18
- **PostgreSQL**: >= 14
- **Database**: `inventory_db`

## ⚙️ Project Setup

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env # Update with your DB credentials (DB_PORT=5433 typical)
npm run start:dev
```
*API runs at `http://localhost:3000`*
*Docs at `http://localhost:3000/api/docs`*

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*UI runs at `http://localhost:5173`*

### 3. Seed Data
```bash
psql -U postgres -d inventory_db -f seed.sql
```

## 🛡 Authentication
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | admin@inventory.com | Admin@123 |
| **Staff** | staff@inventory.com | Staff@123 |

## 📡 API Architecture

### Authentication
- `POST /api/auth/login` - Secure login with Refresh Cookie injection
- `POST /api/auth/refresh` - Silent session recovery
- `POST /api/auth/logout` - Session invalidation with confirmation modal

### Sales & Purchases
- `GET /api/sales` - Filterable sales invoice list
- `GET /api/purchases` - Filterable purchase invoice list
- `GET /api/dashboard/stats` - Consolidated performance metrics

### Inventory
- `GET /api/inventory/products` - Categorized product listing
- `PATCH /api/inventory/products/:id/stock` - Direct stock adjustment
- `PUT /api/inventory/products/:id` - Dynamic product metadata updates

---
