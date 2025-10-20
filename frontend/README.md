# School Management System - Frontend

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create environment file:
   - Copy `.env.example` to `.env`
   - Update `VITE_API_URL` if your backend runs on a different port

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client

## Available Routes

- `/` - Home/Landing page
- `/login` - Login page
- `/dashboard` - Main dashboard (requires authentication in Phase 2)

## Project Structure

```
src/
├── pages/          # Page components
├── utils/          # Utility functions and API config
├── App.jsx         # Main app component with routing
├── main.jsx        # Application entry point
└── index.css       # Global styles with Tailwind
```
