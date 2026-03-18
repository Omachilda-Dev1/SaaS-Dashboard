# SaaS Admin Analytics Dashboard

A professional-grade administrative dashboard built with Next.js 14, focused on high performance, type safety, and a premium user experience. This project serves as a comprehensive example of modern frontend architecture, featuring real-time data visualization, robust form validation, and role-based access control.

## Project Overview

This dashboard is designed to provide a seamless management experience for SaaS administrators. It leverages the latest features of the Next.js App Router and utilizes a custom-built design system powered by Tailwind CSS. The interface is optimized for both light and dark modes, with a specific focus on high-contrast accessibility and smooth transitions.

## Key Features

- Dynamic Analytics: Real-time data visualization using Recharts, including revenue trends, user growth, and session breakdowns.
- Role-Based Access Control (RBAC): UI elements and actions are strictly gated based on user roles (Admin, Editor, Viewer) for a secure, enterprise-ready experience.
- Granular Security Management: A dedicated security sub-page for managing Two-Factor Authentication, updating credentials, and monitoring active device sessions.
- Personalized Identity: A full-featured user profile page that dynamically displays account information, role details, and avatars across the entire dashboard.
- High-Contrast Theme System: A refined, theme-aware design system that ensures perfect visibility and a premium look in both light and dark modes, featuring optimized brand palettes.
- Mobile-First Architecture: Fully responsive layout with a custom animated mobile sidebar and touch-optimized navigation elements.
- Advanced UX Patterns: Implementation of Skeleton Loaders (Ghost UI) and Framer Motion animations to provide a fluid, high-performance feel.

## Tech Stack

- Framework: Next.js 14 (App Router)
- Language: TypeScript
- Styling: Tailwind CSS
- Icons: Lucide React
- Charts: Recharts
- Form Logic: React Hook Form / Zod
- State Management: React Context API

## Getting Started

### Prerequisites

Ensure you have Node.js and npm installed on your machine.

### Installation

1. Clone the repository to your local machine.
2. Navigate to the project directory and install dependencies:

```bash
npm install
```

### Running the Development Server

Start the development server with:

```bash
npm run dev
```

The application will be available at http://localhost:3000.

## Architecture and Design Decisions

This project prioritizes clean code and senior-level architectural patterns:

- Separation of Concerns: Business logic is separated from UI components, with mock data centralized in a dedicated library.
- Custom Typography: Utilizes the Inter font family for maximum readability across all screen sizes.
- SVG Optimization: All charts are responsive and utilize custom SVG gradients for a premium aesthetic.
- Zero Layout Shift: Skeletons are sized to match the exact dimensions of final components to prevent jarring layout jumps during hydration.

---

License: MIT
