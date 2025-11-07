# 📝 MERN Notes Application

A full-stack notes application built with the MERN stack (MongoDB, Express.js, React, Node.js) featuring a modern UI with rich text editing, user authentication, and comprehensive note management capabilities.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

## ✨ Features

### 🔐 Authentication & Authorization
- User registration and login
- JWT-based authentication
- Password reset via email
- Change password functionality
- Secure profile management
- Session management

### 📓 Note Management
- Create, read, update, and delete notes
- Rich text editor with formatting options (bold, italic, lists, etc.)
- Pin important notes to the top
- Archive old notes
- Color-coding system for visual organization
- Tag-based categorization
- Full-text search across notes
- Filter by pinned, archived, color, or tags
- Sort by date or title

### 👤 User Profile
- View and edit profile information
- Update username, email, first name, and last name
- Change password securely
- Avatar initials display
- Breadcrumb navigation

### 🎨 UI/UX Features
- Modern glassmorphic design
- Black and yellow color theme
- Floating animated background orbs
- Responsive design for all devices
- Smooth animations with Framer Motion
- Loading states and error handling
- Toast notifications

## 🚀 Tech Stack

### Frontend
- **React 19.1.1** - UI library
- **TypeScript 5.9.3** - Type safety
- **Vite 7.1.7** - Build tool
- **TailwindCSS 4.1.16** - Styling
- **React Router 7.9.4** - Routing
- **React Query 5.90.5** - Server state management
- **Framer Motion 12.23.24** - Animations
- **TipTap 3.7.2** - Rich text editor
- **React Hook Form 7.65.0** - Form handling
- **Zod 4.1.12** - Schema validation
- **Axios 1.12.2** - HTTP client
- **Jest 30.2.0** - Testing framework

### Backend
- **Node.js** - Runtime environment
- **Express 5.1.0** - Web framework
- **TypeScript** - Type safety
- **MongoDB 8.18.2** (Mongoose) - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing
- **Rate Limiting** - API protection
- **Pino** - Logging
- **Mocha & Chai** - Testing framework

## 📁 Project Structure

```
zainrasool-mern-10pshine/
├── backend/
│   ├── controllers/          # Route controllers
│   │   ├── auth.controller.ts
│   │   └── note.controller.ts
│   ├── DTOs/                 # Data Transfer Objects
│   │   ├── auth.dtos.ts
│   │   └── note.dtos.ts
│   ├── middleware/           # Custom middleware
│   │   ├── auth.middleware.ts
│   │   └── authorization.middleware.ts
│   ├── models/               # Mongoose models
│   │   ├── User.ts
│   │   └── Note.ts
│   ├── routes/               # API routes
│   │   ├── auth.routes.ts
│   │   └── note.routes.ts
│   ├── services/             # Business logic
│   │   ├── auth.service.ts
│   │   └── note.service.ts
│   ├── test/                 # Backend tests
│   │   ├── controllers/
│   │   ├── models/
│   │   └── services/
│   ├── types/                # TypeScript types
│   ├── utils/                # Utility functions
│   │   └── jwt.util.ts
│   ├── server.ts             # Entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── auth/         # Auth components
│   │   │   │   ├── LoginForm.tsx
│   │   │   │   ├── RegisterForm.tsx
│   │   │   │   ├── ForgotPasswordForm.tsx
│   │   │   │   └── ChangePasswordModal.tsx
│   │   │   ├── notes/        # Note components
│   │   │   │   ├── NoteCard.tsx
│   │   │   │   ├── NoteForm.tsx
│   │   │   │   ├── NotesList.tsx
│   │   │   │   ├── NotesFilter.tsx
│   │   │   │   └── RichTextEditor.tsx
│   │   │   └── FloatingBallsBackground.tsx
│   │   ├── hooks/            # Custom React hooks
│   │   │   ├── useAuth.ts
│   │   │   ├── useNotes.ts
│   │   │   └── useProfile.ts
│   │   ├── pages/            # Page components
│   │   │   ├── LoginPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── NotesPage.tsx
│   │   │   └── ProfilePage.tsx
│   │   ├── lib/              # Utilities
│   │   │   ├── axios.ts
│   │   │   ├── queryClient.ts
│   │   │   └── validations.ts
│   │   ├── types/            # TypeScript types
│   │   │   ├── auth.ts
│   │   │   ├── note.ts
│   │   │   └── api.ts
│   │   ├── config/           # Configuration
│   │   │   └── env.ts
│   │   ├── __tests__/        # Frontend tests
│   │   │   ├── auth.workflow.test.ts
│   │   │   └── notes.workflow.test.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── jest.config.ts        # Jest configuration
│   ├── vite.config.ts        # Vite configuration
│   ├── tailwind.config.js    # Tailwind configuration
│   └── package.json
│
├── .gitignore
├── package.json
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone the Repository
```bash
git clone https://github.com/Zain4391/zainrasool-mern-10pshine.git
cd zainrasool-mern-10pshine
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cat > .env << EOL
PORT=5000
MONGODB_URI=mongodb://localhost:27017/notes-app
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
NODE_ENV=development
EOL

# Build TypeScript
npm run build

# Start development server
npm run dev

# Or start production server
npm start
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cat > .env << EOL
VITE_API_URL=http://localhost:5000/api
EOL

# Start development server
npm run dev

# Or build for production
npm run build
npm run preview
```

### 4. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## 🧪 Running Tests

### Backend Tests
```bash
cd backend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Frontend Tests
```bash
cd frontend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 📝 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password with token |
| POST | `/api/auth/change-password` | Change password (authenticated) |
| GET | `/api/auth/profile/:userId` | Get user profile |
| PUT | `/api/auth/profile` | Update user profile |

### Notes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notes` | Get all notes (with filters) |
| GET | `/api/notes/:id` | Get single note |
| POST | `/api/notes` | Create new note |
| PATCH | `/api/notes/:id` | Update note |
| DELETE | `/api/notes/:id` | Delete note |

### Query Parameters for GET /api/notes
- `isPinned` - Filter by pinned status (true/false)
- `isArchived` - Filter by archived status (true/false)
- `color` - Filter by color (hex code)
- `tags` - Filter by tags (comma-separated)

## 🔒 Environment Variables

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/notes-app
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 🎨 Color Scheme

The application uses a modern black and yellow theme:
- **Background**: Black (#000000)
- **Primary Accent**: Yellow (#FFEB3B, #FCD34D)
- **Cards**: Glassmorphic with gray gradients
- **Text**: White and gray tones
- **Note Colors**: 
  - Yellow (#FFEB3B)
  - Green (#4CAF50)
  - Blue (#2196F3)
  - Red (#FF5722)
  - Purple (#9C27B0)

## 🧩 Key Features Implementation

### Rich Text Editor
Built with TipTap, supporting:
- Bold, italic, underline
- Headings (H1-H6)
- Bullet and numbered lists
- Code blocks
- Blockquotes
- Undo/redo

### Note Filtering & Search
- Real-time search across title and content
- Filter by multiple criteria simultaneously
- Sort by date or alphabetically
- Pinned notes always appear first

### Security Features
- JWT token-based authentication
- Password hashing with bcrypt
- HTTP-only cookies (optional)
- Rate limiting on API endpoints
- Helmet.js for security headers
- CORS configuration
- Input validation with Zod
- XSS protection

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👨‍💻 Author

**Zain Rasool**
- GitHub: [@Zain4391](https://github.com/Zain4391)
- Repository: [zainrasool-mern-10pshine](https://github.com/Zain4391/zainrasool-mern-10pshine)

## 🙏 Acknowledgments

- 10Pearls Shine Internship Program
- MERN Stack Community
- Open Source Contributors

## 📞 Support

For issues, questions, or contributions, please open an issue on the [GitHub repository](https://github.com/Zain4391/zainrasool-mern-10pshine/issues).

---

Made with ❤️ by Zain Rasool
