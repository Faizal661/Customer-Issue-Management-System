# 🎫 Customer Issue Management System

A high-performance, real-time support ticketing platform designed to bridge the gap between customers and support teams. This system prioritizes security through Redis-backed session management and provides a seamless user experience with live status updates and interactive analytics.

---

## 🌟 Key Features

### 👤 For Users

- **Dynamic Ticket Creation**: Easily raise issues with specific categories, descriptions, and priority levels.
- **Real-Time Communication**: Engage in live chat with admins regarding your tickets.
- **Status Tracking**: Visual progress indicators (**Open, In Progress, Resolved, Closed**) updated in real-time.

### 🛡️ For Admins

- **Global Oversight**: View and manage all user-submitted tickets from a centralized dashboard.
- **Status Management**: Transition ticket states and respond to users instantly.
- **Performance Analytics**: Data-driven insights into ticket volume, resolution times, and category distribution.

---

## 🛠️ Technology Stack

| Layer                | Technologies                                  |
| -------------------- | --------------------------------------------- |
| **Frontend**         | React, TypeScript, Tailwind CSS               |
| **Backend**          | Node.js, Express (MVC Pattern)                |
| **Database**         | MySQL with Sequelize ORM                      |
| **Caching/Security** | Redis (Refresh Token Rotation & Blacklisting) |
| **Real-time**        | Socket.io                                     |
| **Form Management**  | Formik & Yup (Schema Validation)              |
| **Visualization**    | Recharts (Analytics Dashboard)                |
| **UX/UI**            | React Hot Toast (Notifications)               |

---

## 🔒 Security Architecture

This project implements an industry-standard security flow:

- **JWT Strategy**: Dual-token system (Short-lived Access Token + Long-lived Refresh Token).
- **Storage**: Tokens are stored in `HttpOnly`, `Secure`, and `SameSite` cookies to mitigate XSS and CSRF attacks.
- **Redis Integration**:
  - **Blacklisting**: On logout, the Access Token's unique ID (`jti`) is stored in Redis until it expires, preventing token reuse.
  - **Refresh Rotation**: Every time a new access token is requested, the refresh token is rotated to prevent session hijacking.
- **RBAC**: Strict middleware-level Role-Based Access Control for User and Admin roles.

---

## 📡 Socket.io Events

The real-time layer ensures that neither the user nor the admin ever needs to refresh their page:

- **joinTicket**: Scopes communication to a specific ticket ID.
- **sendMessage / receiveMessage**: Facilitates the live chat experience.
- **statusUpdated**: Broadcasts ticket state changes to the user immediately.

---

## 🚀 Installation & Setup

### 1. Prerequisites

- Node.js (v18+)
- MySQL Server
- Redis Server (running on port `6379`)
- Yarn package manager

### 2. Environment Configuration

Create a `.env` file in the `/server` directory:

```env
PORT=5000
CLIENT_ORIGIN=

DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=issue_management_db

ACCESS_TOKEN_SECRET=your_secret_key
REFRESH_TOKEN_SECRET=your_refresh_key

REDIS_USERNAME=
REDIS_PASSWORD=
REDIS_HOST=
REDIS_PORT=
```

Create a `.env` file in the `/client` directory:

```env
VITE_API_URL=
```

### 3. Backend Setup

```bash
cd server
yarn install
yarn dev
```

Backend will run on: http://localhost:5000

### 4. Frontend Setup

```bash
cd client
yarn install
yarn dev
```

Frontend will run on: http://localhost:5173
