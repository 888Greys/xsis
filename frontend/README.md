# XSIS Frontend

Modern React TypeScript frontend for the XSIS Anonymous Forum Platform.

## 🚀 Features

- **Modern React 18** with TypeScript
- **Material-UI v5** for beautiful, accessible components
- **Redux Toolkit** for state management with RTK Query for API calls
- **React Router v6** for navigation
- **Responsive Design** that works on all devices
- **Real-time Updates** for messages and notifications
- **File Upload** with drag & drop support
- **Private Messaging** system
- **Forum Management** with categories, threads, and posts
- **User Authentication** with JWT tokens

## 🛠️ Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Material-UI (MUI)** - Component library
- **Redux Toolkit** - State management
- **RTK Query** - Data fetching
- **React Router** - Navigation
- **Vite** - Build tool
- **Emotion** - CSS-in-JS styling

## 📦 Installation

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```

## 🔧 Configuration

The frontend is configured to proxy API requests to the backend running on `http://localhost:8000`. This is set up in `vite.config.ts`.

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Layout/         # Layout components (Header, Sidebar)
│   │   └── Messages/       # Message-related components
│   ├── pages/              # Page components
│   │   ├── auth/          # Authentication pages
│   │   ├── forum/         # Forum pages
│   │   ├── messages/      # Messages pages
│   │   ├── files/         # File management pages
│   │   └── profile/       # Profile pages
│   ├── store/             # Redux store configuration
│   │   ├── api/           # RTK Query API slices
│   │   └── slices/        # Redux slices
│   ├── types/             # TypeScript type definitions
│   ├── utils/             # Utility functions
│   ├── theme/             # MUI theme configuration
│   └── hooks/             # Custom React hooks
├── public/                # Static assets
└── package.json
```

## 🎨 Theming

The app uses a custom Material-UI theme with:
- **Primary Color**: Blue (#2563eb)
- **Secondary Color**: Purple (#7c3aed)
- **Typography**: Inter font family
- **Modern Design**: Clean, minimal interface with subtle shadows

## 🔐 Authentication

- JWT token-based authentication
- Automatic token refresh
- Protected routes for authenticated users
- Persistent login state

## 📱 Responsive Design

The frontend is fully responsive and works on:
- **Desktop** (1200px+)
- **Tablet** (768px - 1199px)
- **Mobile** (320px - 767px)

## 🚦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🔗 API Integration

The frontend integrates with the XSIS backend API using RTK Query:

- **Authentication**: Login, register, profile management
- **Forum**: Categories, threads, posts, search
- **Messages**: Private messaging, conversations
- **Files**: Upload, download, management

## 🎯 Key Features

### Forum System
- Browse categories and threads
- Create and reply to posts
- Anonymous posting option
- Search functionality
- Pagination and sorting

### Private Messaging
- Send and receive messages
- Conversation view
- Unread message indicators
- Message search

### File Management
- Upload multiple file types
- File browser with previews
- Public/private file sharing
- File attachments to posts

### User Experience
- Real-time notifications
- Loading states and skeletons
- Error handling
- Responsive navigation
- Dark/light theme support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.