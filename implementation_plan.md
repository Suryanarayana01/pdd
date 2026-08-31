# Convert UI Gallery to Functional React Application

Currently, the project is a "Design System & Gallery" that renders all 50 screens in a grid layout within `App.tsx`. The goal is to transform this into a real, functional application with proper routing and navigation flows, while preserving the gallery view for development purposes.

## Proposed Changes

### 1. Install Dependencies
- Install `react-router-dom` to handle application routing.

### 2. Application Routing Setup

#### [MODIFY] src/App.tsx
- Re-architect `App.tsx` to use `BrowserRouter` and define routes for all 50 screens.
- Move the existing "Gallery" view to a dedicated route (e.g., `/gallery` or `/`) so that the comprehensive preview of all screens is still accessible.
- Create an application shell layout that handles the overall app structure.

### 3. Screen Organization & Routes

Map the existing screen components to appropriate URL paths. For example:
- **Auth:** `/splash`, `/welcome`, `/login`, `/register`, etc.
- **Patient:** `/patient/dashboard`, `/patient/profile`, `/patient/predict`, etc.
- **Doctor:** `/doctor/dashboard`, `/doctor/patients`, `/doctor/consultations`, etc.
- **Consultation:** `/consultation/book`, `/consultation/video`, etc.
- **Utility:** `/settings`, `/notifications`, etc.

### 4. Implement Navigation Logic

#### [MODIFY] Multiple Screen Components (e.g., src/screens/auth/Splash.tsx, src/screens/auth/Welcome.tsx, etc.)
- Update key interactive elements (buttons, links) within the screens to use React Router's `useNavigate` hook or `Link` component.
- Example: The "Get Started" button on the Welcome screen will navigate to `/onboarding`.
- Example: The "Login" button on the login screen will navigate to the respective dashboard based on the role.

## User Review Required

> [!IMPORTANT]
> The current setup has 50 individual screens. Fully wiring up *every* single interaction and state transition across all 50 screens would require a massive amount of boilerplate and state management (e.g., Redux or Context API). 
> 
> **Are you okay if we start by setting up the Router architecture, mapping all screens to URLs, and wiring up the primary navigation flow (Auth -> Dashboard -> Main Features), leaving some of the smaller micro-interactions for later?**

> [!TIP]
> I propose making the root path `/` point to the current Gallery view, so you can easily access any screen during development, and have the actual application start at `/splash`. Let me know if you prefer the app to start directly at `/` instead.

## Verification Plan

### Automated Tests
- Run `npm run dev` and ensure the application compiles without errors.
- Verify that navigating to specific URLs (e.g., `http://localhost:5173/login`) renders the correct screen component.

### Manual Verification
- Click through the Gallery view to ensure it still functions.
- Test the primary navigation flows (e.g., Splash -> Welcome -> Onboarding -> Role Selection -> Login -> Dashboard) to confirm routing works correctly between screens.
