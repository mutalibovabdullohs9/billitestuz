# Online Test Platform

A complete web-based online testing system with Admin and Student roles.

## Features
- **Admin Panel**: Create/Edit Tests, Manage Questions (Easy/Medium/Hard), View Results.
- **Student Panel**: View Available Tests, Take Tests (Timed, Random Questions based on difficulty logic), View History.
- **Smart Logic**: Questions are selected based on student performance category (Excellent/Average/Weak).
- **Security**: JWT Authentication, Role-based access control.

## Tech Stack
- **Frontend**: React, Vite, Tailwind CSS
- **Backend**: Node.js, Express, Sequelize (SQLite)

## Getting Started

1. **Install Dependencies** (if not done automatically):
   ```bash
   cd server
   npm install
   cd ../client
   npm install
   ```

2. **Start the Application**:
   Double-click `start_app.bat` or run:
   ```bash
   ./start_app.bat
   ```

3. **Login Credentials**:
   - **Admin**: 
     - Username: `admin`
     - Password: `admin123`
   - **Student**:
     - You can create student users via API (Postman) or I can add a registration page if requested.
     - Currently, you can register a user using the API or ask the admin to create one.
     - *Note*: For testing, I've enabled a registration endpoint but it's protected. I'll modify `authController` to allow public registration for demo purposes or create a seeder.

## Seeding Data
The system automatically creates an admin user on first run.
To create a student user, you can use the Admin API or use the following default student if I add it.

(I will add a default student user for convenience now).

