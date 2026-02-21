# DevTinder — Full Stack Application

A Tinder-for-developers app built with **Angular 17** (frontend) and **Express + MongoDB** (backend).

---

## 📁 Project Structure

```
DevTinder/
├── devtinder-api/       ← Express REST API
└── devtinder-ui/        ← Angular 17 Frontend
```

---

## 🚀 Quick Start

### 1. Set up the API

```bash
cd devtinder-api
npm install

# Create .env from template
cp .env.example .env
# ⚠ Edit .env and fill in MONGO_URI and JWT_SECRET

npm run dev    # development (nodemon)
# or
npm start      # production
```

**API runs on:** `http://localhost:3000`

### 2. Set up the Angular App

```bash
cd devtinder-ui
npm install
ng serve
```

**App runs on:** `http://localhost:4200`

---

## 🔐 Environment Variables (API)

Edit `devtinder-api/.env`:

```env
PORT=3000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/devtinder
JWT_SECRET=your_long_random_secret_here
JWT_EXPIRY=7d
CLIENT_URL=http://localhost:4200
```

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/signUp` | ❌ | Register new user |
| POST | `/login` | ❌ | Login & get cookie |
| POST | `/logout` | ❌ | Clear session cookie |
| PATCH | `/updatePassword` | ✅ | Change password |
| GET | `/profile` | ✅ | Get my profile |
| PATCH | `/profile/edit` | ✅ | Edit firstName/lastName/age |
| POST | `/sendRequest/:status/:userId` | ✅ | Send interested/ignored |
| PATCH | `/request/review/:status/:requestId` | ✅ | Accept/reject a request |
| GET | `/user/feed` | ✅ | Get developer feed |
| GET | `/user/requests` | ✅ | Get pending requests |
| GET | `/user/connections` | ✅ | Get accepted connections |

---

## 🖥️ Angular Screens

| Route | Screen | Guard |
|-------|--------|-------|
| `/login` | Login page | — |
| `/signUp` | Sign up page | — |
| `/dashboard` | Developer feed with swipe | ✅ AuthGuard |
| `/profile` | Profile + edit + password | ✅ AuthGuard |
| `/requests` | Pending requests (accept/reject) | ✅ AuthGuard |
| `/connections` | My network (accepted connections) | ✅ AuthGuard |

---

## 🐛 Bugs Fixed from Original Code

1. **Login crash** — `const password` variable shadowing fixed
2. **`secondName` vs `lastName` mismatch** — unified to `lastName` everywhere
3. **JWT secret hardcoded** — now from `process.env.JWT_SECRET`
4. **MongoDB URI hardcoded** — now from `process.env.MONGO_URI`
5. **JWT no expiry** — now uses `JWT_EXPIRY` (default 7d)
6. **Cookie `expiresIn`** — fixed to `expires` in logout
7. **CORS too open** — restricted to `CLIENT_URL` only
8. **`/update` routes unprotected** — removed dangerous unauth update endpoints
9. **User schema no validation** — added `required`, `unique` on email
10. **`npm start` infinite loop** — fixed to `node app.js`
11. **API calls commented out in UI** — all wired up and working
12. **Profile page was empty** — fully built with edit + password + stats
13. **`status: 'intrested'` typo** — fixed to `'interested'` in enum + all queries
14. **No AuthGuard** — all private routes now protected
15. **No pagination on feed** — added `?page=&limit=` query params
