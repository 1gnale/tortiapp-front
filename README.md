# TortiApp Frontend

Frontend application for TortiApp built with React, Vite, TypeScript, Tailwind CSS, and shadcn/ui.

## 🚀 Quick Start

### Prerequisites
- Bun installed
- TortiApp backend running on `http://localhost:3000`

### Installation

```bash
# Install dependencies
bun install

# Start development server
bun run dev
```

The app will be available at `http://localhost:5173`

## 🔐 Default Credentials

Use the admin credentials set in the backend:
- **Name:** `Braian`
- **Password:** `MiAmigoJuan123!`

## 📁 Project Structure

```
src/
├── components/         # React components
│   ├── ui/            # shadcn/ui components
│   └── ProtectedRoute.tsx
├── pages/             # Page components
│   ├── LoginPage.tsx
│   └── DashboardPage.tsx
├── store/             # Zustand stores
│   └── authStore.ts   # Authentication state
├── lib/               # Utilities
│   ├── api.ts         # Axios client with interceptors
│   └── utils.ts       # Helper functions
└── App.tsx           # Main app with routing
```

## 🛠️ Tech Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router** - Routing
- **Zustand** - State management
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **shadcn/ui** - Component library

## 🔑 Features

- ✅ JWT Authentication with automatic token refresh
- ✅ Protected routes
- ✅ Persistent login (localStorage)
- ✅ Auto-logout on 401
- ✅ Modern, responsive UI
- ✅ Dark mode support

## 🌐 Environment Variables

Create a `.env` file based on `.env.example`:

```env
VITE_API_URL=http://localhost:3000
```

## 📝 Available Scripts

```bash
# Development server
bun run dev

# Build for production
bun run build

# Preview production build
bun run preview

# Lint code
bun run lint
```

## 🎨 Adding Components

Add shadcn/ui components on-demand:

```bash
bunx shadcn@latest add [component-name]
```

## 📖 Documentation

- [React](https://react.dev/)
- [Vite](https://vite.dev/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Zustand](https://zustand-demo.pmnd.rs/)
- [React Router](https://reactrouter.com/)
