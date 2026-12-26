# Roomsetu_Reimagined

A full-stack room and flatmate matching platform for India. Connect with compatible roommates, find PGs/flats, and match based on lifestyle vibes.

## 📱 Live Demo

- **Web App**: [Roomsetu Web](https://roomsetu.vercel.app) (deployed on Vercel)
- **Mobile App**: Expo Go (scan QR from development server)

## 📊 Project Overview

**Overall Score**: 7.5/10

Roomsetu is a prototype/demo platform that helps students and young professionals find rooms and compatible flatmates across India. The platform features:

- **Room browsing** with filters (city, area, rent, property type)
- **Vibe matching** algorithm based on 10 lifestyle questions
- **Swipe-based flatmate discovery** (Tinder-style)
- **Profile management** with vibe preference editing

## 🏗️ Architecture

```
roomsetu_rea/
├── webapp/              # Next.js 16 (App Router, React 19)
│   └── frontend/        # Tailwind CSS 4, GSAP animations
├── mobile-app/          # Expo React Native, React 19
│   └── src/             # Expo Router, file-based routing
├── shared/              # Shared TypeScript library
│   ├── india/           # Indian states, cities, room types, quiz questions
│   └── matching/        # Compatibility scoring algorithm
├── supabase/            # Database schema (not yet integrated)
└── package.json         # Root dependencies
```

### Tech Stack

| Category | Web | Mobile | Shared |
|----------|-----|--------|--------|
| **Framework** | Next.js 16 (app router) | Expo Router | TypeScript |
| **Language** | React 19 | React 19 | TypeScript 5 |
| **Styling** | Tailwind CSS 4 | Tailwind CSS | Zod (validation) |
| **Animations** | GSAP with ScrollTrigger | React Native Reanimated |—|
| **State** | Zustand (persist) | AsyncStorage |—|
| **Routing** | Next.js file-based | Expo Router |—|
| **Icons** | lucide-react | lucide-react |—|

## ✨ Features

### **Web Application**
- **Hero Section**: Animated stats (36 States, ₹ monthly rents, India)
- **Featured Listings**: Grid of room cards with images, prices, locations
- **Browse Rooms**: Filter by state, city, area, rent, type, occupancy, gender
- **Vibe Matching**: 10-question questionnaire (sleep, food, cleanliness, etc.)
- **Roommate Search**: Swipe-based flatmate discovery
- **List Property**: Form to list a room for rent
- **User Profile**: Edit name, age, bio, and vibe preferences

### **Mobile Application**
- **Welcome Screen**: "ACROSS INDIA" header with green accent
- **Discover**: Swipe cards (Tinder-style) to like/pass potential flatmates
- **Quiz**: 10 lifestyle questions during onboarding
- **Profile**: Name, age, gender, bio, photo setup
- **Matches**: Mutual likes with chat-like interface
- **Settings**: Edit profile, export/delete data, manage vibe preferences

### **Shared Features**
- **10 Vibe Questions**: sleep, food, non-veg kitchen, cleanliness, guests, smoking, drinking, work hours, social mood, noise
- **Compatibility Algorithm**: Weighted scoring (0-100%) with dealbreaker filtering
- **OTP Authentication**: Random 6-digit codes with rate limiting and brute-force protection
- **Indian Localization**: 36 states/UTs, suggested cities, ₹ (Indian Rupee) formatting
- **Responsive Design**: Works across mobile and desktop browsers

## 🚀 Getting Started

### **Prerequisites**

- Node.js v18 or v22
- pnpm (recommended) or npm or bun
- Expo Go (for mobile) - iOS App Store / Android Play Store

### **Web Application**

```bash
# 1. Install dependencies
cd webapp/frontend
npm install

# 2. Start development server
npm run dev

# 3. Open http://localhost:3000 in your browser
```

### **Mobile Application**

```bash
# 1. Install dependencies
cd mobile-app
npm install

# 2. Start Expo development server
npm start

# 3. Install Expo Go on your phone
# 4. Scan the QR code shown in the terminal
# 5. Or run: npm run web (opens in browser)
```

### **Shared Library**

The `shared/` directory contains TypeScript types and the matching algorithm used by both web and mobile applications.

## 📁 Project Structure

```
roomsetu_rea/
├── package.json              # Root package.json
├── webapp/                   # Next.js web app
│   └── frontend/             # Web UI
│       ├── app/              # App router pages
│       ├── components/       # UI components
│       ├── lib/              # Logic and stores
│       ├── next.config.mjs   # Next.js config
│       └── tailwind.config.mjs # Tailwind config
├── mobile-app/               # Expo mobile app
│   ├── src/                  # Source files
│   ├── app.json              # Expo config
│   └── eas.json              # EAS build config
├── shared/                   # Shared TypeScript library
│   ├── india/                # States, cities, room types, quiz
│   └── matching/             # Algorithm (scoreMatch, rankMatches, filterReason)
├── supabase/                 # Database schema (not integrated)
└── README.md                # This file
```

## 🛠️ Available Scripts

### **Web App** (`webapp/frontend/package.json`)
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run typecheck` - Run TypeScript check
- `npm run lint` - Run ESLint

### **Mobile App** (`mobile-app/package.json`)
- `npm start` - Start Expo development server
- `npm run android` - Build/run on Android
- `npm run ios` - Build/run on iOS (Mac only)
- `npm run web` - Start web version in browser
- `npm run lint` - Run ESLint

### **Root** (`package.json`)
- `npm run` - Available scripts

## 🎯 Key Features Workflow

### **Onboarding Flow**
1. **Welcome**: See featured rooms and how it works
2. **Sign in**: OTP verification (123456 for demo, or random for real use)
3. **Profile Setup**: Answer 10 vibe questions (sleep, food, etc.)
4. **Discovery**: Browse rooms or swipe roommates

### **Matching Algorithm**
- **Eligibility Check**: Role, gender, city, area, budget, dates, dealbreakers
- **Score Calculation**: Weighted similarity (0-100%) based on vibe answers
- **Ranking**: Eligible candidates sorted by score
- **Heads-Up**: Highlights the biggest lifestyle difference

### **Vibe Questions** (10 total)
1. **Sleep**: early / normal / night
2. **Food**: veg / non_veg / eggetarian / no_preference
3. **Non-Veg Kitchen**: yes / no
4. **Cleanliness**: 1 (relaxed) - 5 (very tidy)
5. **Guests**: never / rarely / sometimes / often
6. **Smoking**: no / outside_only / yes
7. **Drinking**: no / occasionally / yes
8. **Work Hours**: day / evening / night / irregular / work_from_home
9. **Social Mood**: daytime_party / nighttime_party / balanced / chill / focused
10. **Noise**: 1 (relaxed) - 5 (very tolerant)

## 📸 Screenshots

*(Screenshots would go here)*

### **Web App**
- Landing page with featured rooms grid
- Browse page with filters
- Room detail page
- Match/vibe questionnaire
- Roommate swipe deck

### **Mobile App**
- Welcome screen with QR code
- Discover screen with swipe cards
- Quiz screen with 10 questions
- Profile screen with edit functionality
- Matches screen with mutual likes

## 📐 UI/UX Design

**Color Palette** (consistent across web and mobile):
- **Primary**: `#87C334` (Roomsetu green)
- **Background**: `#FAFAF8` (light gray)
- **Paper/White**: `#FFFFFF`
- **Line/Border**: `#E2E5DB`
- **Muted Text**: `#596274`
- **Accent Text**: `#467509`

**Design Principles**:
- Mobile-first responsive design
- Consistent color scheme across web and mobile
- GSAP animations for entrance effects
- Accessible color contrasts
- Gesture-based interactions (swipe)

## 📚 API Routes (Backend)

The web app has backend API routes under `webapp/frontend/app/api/`:
- `GET/POST /api/rooms` - Listing CRUD
- `POST /api/matches` - Find matches
- `POST /api/rooms/[id]/flag` - Report listing
- `GET/POST /api/auth/otp/send` - Send OTP
- `POST /api/auth/otp/verify` - Verify OTP
- `POST /api/auth/session` - Session verification
- `POST /api/auth/logout` - Logout

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes
4. Run `npm run typecheck` to ensure no TypeScript errors
5. Commit with descriptive messages
6. Push and create a Pull Request

## 📜 License

This project is licensed under the MIT License. See the `LICENSE` file for details.

## 📧 Contact

- **GitHub**: [Aashish-Kumar-2298/Roomsetu_Reimagined](https://github.com/Aashish-Kumar-2298/Roomsetu_Reimagined)
- **Note**: This is a prototype/demo version with mock data. Real backend integration (Supabase) would be needed for production.

---

**Built with ❤️ for the Roomsetu community**