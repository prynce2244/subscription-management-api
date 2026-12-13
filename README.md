# Subscription Management API

A RESTful Subscription Management API built with **Node.js, Express.js and MongoDB Atlas**. The application allows users to register, authenticate, view subscription plans, subscribe to plans, manage subscriptions, cancel subscriptions and renew expired or cancelled subscriptions.

## Project Overview

This project was developed as part of the TS Academy Backend Engineering Capstone Project 15.

The API provides authentication, role-based authorization, subscription plan management, subscription lifecycle management, input validation, error handling and API documentation.

## Features

### Authentication and Authorization
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes.
- Role-based access control for administrators and regular users.
- User profile retrieval.

### Subscription Plan Management
- Create subscription plans.
- Retrieve all active plans.
- Retrieve an individual plan.
- Update existing plans.
- Deactivate subscription plans.
- Admin-only plan creation, updating and deactivation.

### Subscription Management
- Subscribe to an available plan.
- Retrieve the logged-in user's subscription.
- Retrieve all subscriptions (admin only).
- Cancel an active subscription.
- Manually renew a cancelled or expired subscription.
- Prevent users from having multiple active subscriptions.
- Track subscription status and renewal count.

### Security and Validation
- Password hashing with bcryptjs.
- JWT authentication.
- Role-based authorization.
- Request validation using express-validator.
- Security headers using Helmet.
- CORS configuration.
- API rate limiting.
- Centralized error handling.

## Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- express-validator
- Helmet
- CORS
- express-rate-limit
- Swagger / OpenAPI
- Jest
- Supertest
- Postman

## Project Structure

```text
SubscriptionManagementApp4/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── authController.js
│   ├── planController.js
│   └── subscriptionController.js
│
├── docs/
│   └── swagger.js
│
├── middleware/
│   ├── adminMiddleware.js
│   ├── authMiddleware.js
│   ├── errorMiddleware.js
│   └── validateRequest.js
│
├── models/
│   ├── User.js
│   ├── Plan.js
│   └── Subscription.js
│
├── routes/
│   ├── authRoutes.js
│   ├── planRoutes.js
│   └── subscriptionRoutes.js
│
├── scripts/
│   └── createAdmin.js
│
├── tests/
│   ├── app.test.js
│   ├── auth.test.js
│   └── subscription.test.js
│
├── .env
├── .gitignore
├── app.js
├── server.js
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate into the project directory

```bash
cd SubscriptionManagementApp4
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root directory.

Add the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d
```

Replace the placeholder values with your own configuration.

**Security:** Never upload your `.env` file, MongoDB credentials or JWT secret to GitHub.

### 5. Start the development server

```bash
npm run dev
```

### 6. Start the production server

```bash
npm start
```

The local API server runs at:

```text
http://localhost:5000
```

## API Documentation

Swagger UI provides interactive documentation for the API.

After starting the server, open:

```text
http://localhost:5000/api-docs/
```

The documentation covers authentication, subscription plans and subscription management.

### Live Deployment

The Subscription Management API is deployed on Render.

- **Live API:** https://subscription-management-api-aen9.onrender.com/
- **Health Check:** https://subscription-management-api-aen9.onrender.com/api/health
- **Swagger API Documentation:** https://subscription-management-api-aen9.onrender.com/api-docs/

**Note:** The Render free instance may spin down after inactivity. The first request after a period of inactivity may take longer to respond.

## API Endpoints

### Authentication

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register a user | Public |
| POST | `/api/auth/login` | Login a user | Public |
| GET | `/api/auth/me` | Retrieve user profile | Authenticated |

### Subscription Plans

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/plans` | Retrieve active plans | Public |
| GET | `/api/plans/:id` | Retrieve a plan by ID | Public |
| POST | `/api/plans` | Create a plan | Admin |
| PUT | `/api/plans/:id` | Update a plan | Admin |
| PATCH | `/api/plans/:id/deactivate` | Deactivate a plan | Admin |

### Subscriptions

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/subscriptions` | Subscribe to a plan | Authenticated |
| GET | `/api/subscriptions/my` | Retrieve own subscription | Authenticated |
| GET | `/api/subscriptions` | Retrieve all subscriptions | Admin |
| PATCH | `/api/subscriptions/:id/cancel` | Cancel a subscription | Authenticated |
| POST | `/api/subscriptions/:id/renew` | Renew a subscription | Authenticated |

Protected endpoints require a JWT access token in the Authorization header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## Database Models

The application uses three primary MongoDB models:

- **User:** Stores user information, hashed passwords and account roles.
- **Plan:** Stores subscription plan details, pricing, currency, billing cycle and features.
- **Subscription:** Stores user and plan references, subscription dates, status, renewal preference and renewal count.

The subscription model uses database indexing to help enforce the one-active-subscription-per-user rule.

## Subscription Business Rules

- Only authenticated users can subscribe to plans.
- Only active plans can be selected for new subscriptions.
- A user cannot maintain more than one active subscription at a time.
- Users can cancel their active subscriptions.
- Cancelled or expired subscriptions can be manually renewed when the user has no other active subscription.
- Subscription renewal updates the subscription dates and renewal count.
- Only administrators can create, update or deactivate plans and retrieve all subscriptions.

**Note:** The current implementation supports subscription management and manual renewal. It does not yet integrate a payment gateway or automatically charge users.

## Running Automated Tests

The project uses Jest and Supertest for automated testing.

Run:

```bash
npm test
```

The test suite covers API health checks, authentication validation, subscription authentication and administrator authorization.

## API Testing

Postman can be used to test the API endpoints, including:

- User registration and login.
- JWT authentication.
- Administrator authorization.
- Subscription plan creation and retrieval.
- Subscription creation.
- Subscription cancellation.
- Subscription renewal.
- Validation and error responses.

Swagger UI is also available for exploring the documented endpoints.

## Error Handling

The API uses a centralized error-handling middleware and consistent JSON response structures.

Examples of HTTP status codes include:

- `200` – Successful request.
- `201` – Resource created.
- `400` – Validation error or invalid request.
- `401` – Authentication required.
- `403` – Insufficient permissions.
- `404` – Resource not found.
- `409` – Conflict.
- `500` – Internal server error.

## Environment and Security

- Environment variables are managed using dotenv.
- Passwords are hashed before storage.
- JWT tokens protect private routes.
- Admin privileges are checked through authorization middleware.
- Sensitive environment files are excluded from version control using `.gitignore`.

## Project Status

The core backend functionality, API routes, validation, authentication, authorization, automated tests and Swagger documentation have been implemented.

GitHub publication, deployment and any additional capstone submission requirements should be completed and verified before final submission.

## Author

**Prince Epere**

TS Academy Backend Engineering Capstone – Project 15

Subscription Management API