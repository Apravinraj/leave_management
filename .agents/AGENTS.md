# Leave Management System - Custom Rules

## Design & Color Palette Guidelines
- **Theme**: Clean modern layout with vibrant gradients (`linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)`), glassmorphism cards (`rgba(255, 255, 255, 0.85)` backdrop blur), clear typography, and subtle micro-animations.

## Authentication & Routing Rules
- **Initial View**: The default root route `/` displays the **Employee Login** page at `/login`.
- **Admin / Manager Login Route**: Admin and Manager login MUST be separated and accessible via a distinct URL: `/admin-login`.
- **Route Guards**:
  - Employee Dashboard (`/dashboard`) is protected and requires an authenticated employee session.
  - Admin/Manager Dashboard (`/admin/dashboard` or `/admin`) is protected and requires an authenticated Admin/Manager session.
  - Direct URL access to dashboard routes without authentication redirects back to the respective login page.
