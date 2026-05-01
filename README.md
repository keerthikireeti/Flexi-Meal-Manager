# Flexi Meal Management System

## Prerequisites
- Node.js (v14+ recommended)
- MySQL Server

## Database Setup
1. Ensure your MySQL server is running.
2. Open your MySQL client and run the SQL script located in the root directory:
   ```bash
   mysql -u root -p < schema.sql
   ```
   *(Adjust username `-u root` and omit `-p` if you don't have a password set)*
3. This creates the `fleximeal` database, necessary tables, and a default admin user.

## Backend Setup
1. Navigate to the `backend` folder: `cd backend`
2. Install dependencies: `npm install`
3. Update `.env` file if your database credentials differ from the defaults (e.g. if you have a DB password).
4. Run the development server: `npm run dev` or `node server.js`
   - The backend runs on `http://localhost:5000`

## Frontend Setup
1. Open a new terminal and navigate to the `frontend` folder: `cd frontend`
2. Install dependencies: `npm install`
3. Start the Vite development server: `npm run dev`
   - The frontend usually runs on `http://localhost:5173`

## Login Details
- **Admin**: email: `admin@fleximeal.com`, password: `admin123`
- **User**: Register a new user on the web interface.
