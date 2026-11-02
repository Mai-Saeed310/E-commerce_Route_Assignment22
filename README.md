# Project Name

E-commerce API (Route Task)

# Project Description

A RESTful back-end for an e-commerce store, built with **NestJS**, **TypeScript** and **MongoDB**.
It covers user registration with email OTP, role-based access (user / admin),
a product catalog (brands, categories, sub-categories, products), shopping cart, wishlist, coupons,
and orders with cash or **Stripe** card payment.

## Features

- **Authentication & authorization**
  - Sign up with email confirmation via a one-time password (OTP) sent by email (OTP is stored hashed in Redis and expires after 2 minutes).
  - Sign in returns JWT access and refresh tokens (access: 1 day, refresh: 1 year).
  - Separate secret keys and token prefixes for `user` and `admin` roles.
  - Route protection with `@Auth('admin')` / `@Auth('user')` (auth guard + roles guard).
- **Catalog management**: brands, categories, sub-categories and products with auto-generated slugs, image upload, and soft-delete fields.
- **Cart**: add/remove products and update quantities; subtotal is recalculated on every save.
- **Wishlist**: add, list and remove products.
- **Coupons**: percentage coupons (1–100) with a validity period; each user can use a coupon only once.
- **Orders**: stock validation, coupon discount, cash or card payment, automatic stock decrement, and Stripe Checkout sessions with a webhook endpoint.
- **File uploads**: Multer (memory or disk storage, image type and 5 MB size limits) and AWS S3 (upload, multipart upload, pre-signed URLs).
- **Validation**: `class-validator` DTOs and Zod.

## Tech Stack

| Framework => NestJS 11, TypeScript |
| Database =>MongoDB with Mongoose |
| Cache / OTP store => Redis |
| Auth => JWT (`@nestjs/jwt`), bcrypt |
| Payments => Stripe |
| File storage => AWS S3, Multer |
| Email => Nodemailer |
| Validation => class-validator, class-transformer, Zod |
| Tooling => ESLint, Prettier, Jest, Supertest |

## Project Structure

```
src/
├── common/        # enums, auth guards, roles decorator, multer config, pipes, token service
├── models/        # Mongoose schemas (User, Brand, Category, SubCategory, Product, Cart, Wishlist, Coupon, Order)
├── Repository/    # data-access layer (one repository per model)
├── modules/       # feature modules: users, brand, category, SubCategory, product, cart, whishlist, coupon, order
├── redis/         # Redis module and service (OTP and token keys)
├── utiliti/       # email (events/templates), hashing/encryption, S3 and Stripe services
├── app.module.ts
└── main.ts
```

## Getting Started

## Project Structure

### Prerequisites

- Node.js 18+ and npm
- A MongoDB database (local or Atlas)
- A Redis instance
- (Optional, for the related features) an AWS S3 bucket, a Stripe account and a Gmail/SMTP account

### Installation

```bash
git clone https://github.com/Mai-Saeed310/E-commerce_Route_Task.git
cd E-commerce_Route_Task
npm install
```

### Run the project

```bash
# development
npm run start

# watch mode
npm run start:dev

# production
npm run build
npm run start:prod
```

The server runs on `http://localhost:3000` by default.

## Authentication

Protected endpoints expect the token in the `Authorization` header, using the prefix that matches the role (the values of `PREFIX_USER` / `PREFIX_ADMIN` in your `.env`):

```
Authorization: <PREFIX> <access_token>
```

## API Endpoints

Access: **Public** = no token, **User** / **Admin** = token with that role.

### Users — `/users`

| Method | Endpoint                            | Access        | Description                                         |
| ------ | ----------------------------------- | ------------- | --------------------------------------------------- |
| POST   | `/users/sign-up`                    | Public        | Register a new account and send an OTP by email     |
| POST   | `/users/confirm-email`              | Public        | Confirm the email with the OTP                      |
| POST   | `/users/sign-in`                    | Public        | Sign in and receive access/refresh tokens           |
| GET    | `/users/get-profile`                | Authenticated | Get the current user's profile                      |
| GET    | `/users`                            | Admin         | List all users                                      |
| POST   | `/users/upload-profile-picture`     | Authenticated | Upload a profile picture (field `attachment`)       |
| POST   | `/users/upload-profile-picture-AWS` | Authenticated | Upload a profile picture to S3 (field `attachment`) |

### Brands — `/brand`

| Method | Endpoint                  | Access | Description                                     |
| ------ | ------------------------- | ------ | ----------------------------------------------- |
| POST   | `/brand/creat-brand`      | Admin  | Create a brand with a logo (field `attachment`) |
| PATCH  | `/brand/update-brand/:id` | Admin  | Update a brand                                  |
| GET    | `/brand`                  | Public | List brands                                     |
| DELETE | `/brand/:id`              | Admin  | Delete a brand                                  |

### Categories — `/category`

| Method | Endpoint                   | Access | Description       |
| ------ | -------------------------- | ------ | ----------------- |
| POST   | `/category/creat-category` | Admin  | Create a category |
| PATCH  | `/category/update/:id`     | Admin  | Update a category |
| GET    | `/category`                | Public | List categories   |
| DELETE | `/category/:id`            | Admin  | Delete a category |

### Sub-categories — `/subCategory`

| Method | Endpoint                              | Access | Description           |
| ------ | ------------------------------------- | ------ | --------------------- |
| POST   | `/subCategory/creat-subCategory`      | Admin  | Create a sub-category |
| PATCH  | `/subCategory/update-subCategory/:id` | Admin  | Update a sub-category |
| GET    | `/subCategory`                        | Public | List sub-categories   |
| DELETE | `/subCategory/:id`                    | Admin  | Delete a sub-category |

### Products — `/product`

| Method | Endpoint                      | Access | Description                  |
| ------ | ----------------------------- | ------ | ---------------------------- |
| POST   | `/product/create-product`     | Admin  | Create a product with images |
| PATCH  | `/product/update-product/:id` | Admin  | Update a product             |
| GET    | `/product`                    | Public | List products                |
| DELETE | `/product/:id`                | Admin  | Delete a product             |

### Cart — `/cart`

| Method | Endpoint                           | Access | Description                    |
| ------ | ---------------------------------- | ------ | ------------------------------ |
| POST   | `/cart/creat-cart`                 | Admin  | Add a product to the cart      |
| PATCH  | `/cart/update-quantity/:productId` | User   | Update a product's quantity    |
| DELETE | `/cart/:productId`                 | User   | Remove a product from the cart |

### Wishlist — `/wishlist`

| Method | Endpoint                  | Access | Description                        |
| ------ | ------------------------- | ------ | ---------------------------------- |
| POST   | `/wishlist/wishlist-cart` | User   | Add a product to the wishlist      |
| GET    | `/wishlist`               | User   | Get the wishlist                   |
| DELETE | `/wishlist/:id`           | User   | Remove a product from the wishlist |

### Coupons — `/coupon`

| Method | Endpoint                | Access | Description                                         |
| ------ | ----------------------- | ------ | --------------------------------------------------- |
| POST   | `/coupon/create-coupon` | Admin  | Create a coupon (code, percentage, start/end dates) |

### Orders — `/order`

| Method | Endpoint                   | Access | Description                                                                     |
| ------ | -------------------------- | ------ | ------------------------------------------------------------------------------- |
| POST   | `/order/create-order`      | Admin  | Create an order from the cart (address, phone, payment method, optional coupon) |
| POST   | `/order/payment-strip/:id` | Admin  | Create a Stripe Checkout session for a card order and return its URL            |
| POST   | `/order/webhook`           | Public | Stripe webhook that marks the order as paid                                     |
| POST   | `/order/refund/:id`        | Admin  | Refund an order                                                                 |

## Order Flow

1. Add products to the cart.
2. `POST /order/create-order` — validates the coupon, the cart and product stock, then creates the order (`pending`), decrements stock, and records the coupon usage. For cash orders the cart is emptied.
3. For card orders, `POST /order/payment-strip/:id` returns a Stripe Checkout URL; after payment, Stripe calls `/order/webhook` and the order is marked as paid.

Order statuses: `pending`, `shipped`, `delivered`, `cancelled`. Payment statuses: `paid`, `unpaid`, `refunded`.

## License

UNLICENSED (private project).

## Author

Mai Saeed
GitHub: https://github.com/Mai-Saeed310
