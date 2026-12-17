# GymFlex Backend

Location-Based Gym Discovery & Flexible Day-Pass Booking System — REST API backend built with Node.js, Express.js, and MongoDB Atlas.

* **Frontend Repository:** [heisgikaru/gymflex-frontend](https://github.com/heisgikaru/gymflex-frontend)
* **Default Branch:** `develop`
* **Course / Project:** APT 4900A (United States International University–Africa)
* **Lecturer:** Prof. Stanley Githinji
* **SDG Alignment:** SDG 3 (Good Health and Well-Being) & SDG 9 (Industry, Innovation, and Infrastructure)

## Tech Stack

* **Runtime & Framework:** Node.js, Express.js
* **Database:** MongoDB Atlas (via Mongoose)
* **Configuration & Security:** `dotenv`, explicit CORS origin allowlist with `credentials: true`
* **Payments:** Paystack integration for flexible day-pass bookings

## Features

* RESTful route structure for authentication, gym listings, bookings, and payments
* Booking-to-approval workflow with user booking history (`/api/payments/my-bookings`)
* Dynamic CORS allowlist supporting local frontend dev servers (`localhost:3000`, `5173`, `5174` and `127.0.0.1` equivalents)
* Database-first startup: connects to MongoDB Atlas before accepting HTTP requests

## Project Structure

```text
gymflex-backend/
├── config/
├── controllers/
├── images/
├── middleware/
├── models/
├── routes/
│   ├── authRoutes.js
│   ├── gymRoutes.js
│   ├── bookingRoutes.js
│   └── paymentRoutes.js
├── .gitignore
├── package.json
└── server.js
```

## Mounted API Routes

| Base Path | Description |
| :--- | :--- |
| `GET /` | Health check (`GymFlex API is running securely...`) |
| `/api/auth` | User authentication routes |
| `/api/gyms` | Gym discovery and listing routes |
| `/api/bookings` | Day-pass booking and approval routes |
| `/api/payments` | Payment handling and booking payment lookup (e.g., `/api/payments/my-bookings`) |

## Local Setup

1. **Clone the repository**
   ```bash
   git clone -b develop [https://github.com/heisgikaru/gymflex-backend.git](https://github.com/heisgikaru/gymflex-backend.git)
   cd gymflex-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create a `.env` file in the project root** (ignored by Git via `.gitignore`):
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/<database>?retryWrites=true&w=majority
   JWT_SECRET=<your_jwt_secret>
   PAYSTACK_SECRET_KEY=<your_paystack_test_secret_key>
   ```
   *(Rename `JWT_SECRET` / `PAYSTACK_SECRET_KEY` if your local controllers expect different variable names.)*

4. **Start the server**
   ```bash
   node server.js
   ```
   Wait until the terminal logs `MongoDB Connected: ...` followed by `Server running securely on port 5000`.

## Security Notes

* `.env` and `node_modules/` are excluded via `.gitignore`.
* Do not commit database URIs, JWT secrets, or Paystack secret keys (`sk_...`).

## Author

Mark Waweru Gikaru ([@heisgikaru](https://github.com/heisgikaru))