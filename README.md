# URL Shortener - Frontend

A modern URL shortener frontend built with React, Vite, TypeScript, and Tailwind CSS.

## Tech Stack

- **React 19** - UI library
- **Vite** - Build tool and dev server
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling
- **Material UI (MUI)** - Component library
- **TanStack Query** - Data fetching and caching
- **Zustand** - State management
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Hot Toast** - Notifications

## Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running (see server README)

## Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
```

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=your_api_url_here
```

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `https://api.example.com/api` |

## Development

```bash
# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

## Build

```bash
# Type check and build for production
npm run build

# Preview production build locally
npm run preview
```

## Project Structure

```
client/
  src/
    auth/           # Authentication pages (Login, Register)
    components/     # Reusable UI components
    contexts/       # React context providers
    hooks/          # Custom React hooks
    pages/          # Page components
    services/       # API service functions
    App.tsx         # Main app component
    main.tsx        # Entry point
    index.css       # Global styles
  public/           # Static assets
  index.html        # HTML template
```

## Features

- User authentication (register, login, logout)
- Create shortened URLs
- View and manage your URLs
- Copy URLs to clipboard
- Delete URLs
- Responsive design
- Dark/light theme support

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Set the **Root Directory** to `client` (or deploy this folder as a separate repository)
4. Add environment variables:
   - `VITE_API_URL` - Your backend API URL
5. Deploy

### Netlify

1. Push your code to GitHub
2. Import the project in [Netlify](https://netlify.com)
3. Set **Publish directory** to `dist`
4. Add environment variables
5. Deploy

### Manual Deployment

```bash
# Build the project
npm run build

# The dist/ folder contains the static files
# Upload to any static hosting service
```

## Linting

```bash
# Run ESLint
npm run lint
```

## API Integration

The frontend expects the following API endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login user |
| POST | `/auth/logout` | Logout user |
| POST | `/auth/refresh` | Refresh access token |
| GET | `/urls` | Get user's URLs |
| POST | `/urls` | Create short URL |
| DELETE | `/urls/:id` | Delete URL |
| GET | `/:shortCode` | Redirect to original URL |

## License

MIT