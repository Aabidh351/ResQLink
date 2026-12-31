# ResQLink – Emergency Relief & Assistance Platform

ResQLink is a mobile-based emergency relief and assistance platform designed to connect people in need with volunteers, relief organizations, and available shelters.

The platform streamlines emergency assistance requests, volunteer coordination, shelter management, and accommodation applications through a centralized system.

## Project Overview

During emergencies and natural disasters, connecting affected people with the right resources can be challenging. ResQLink aims to simplify this process by providing a platform where citizens can request assistance, organizations can coordinate relief operations, and volunteers can contribute to ongoing activities.

## Key Features

### 1. Authentication & User Management
- Secure user authentication with Better Auth.
- JWT-based API authentication.
- Role-based access control.
- Profile management.
- Profile image uploads.

### 2. Assistance Request Management
- Citizens can submit emergency assistance requests.
- Support for different assistance categories.
- Location selection using GPS or a map picker.
- Citizens can manage their pending requests.
- Organizations can view and manage incoming requests.
- Request status tracking and history.

### 3. Volunteer Management
- Citizens can apply to become volunteers.
- Administrators can review and approve or reject applications.
- Approved applicants receive volunteer access.
- Organizations can assign volunteers to assistance requests.
- Volunteers can accept, reject, start, and complete assigned tasks.
- Volunteers can provide a reason when rejecting an assignment.
- Volunteer task history.

### 4. Location-Based Coordination
- GPS-based location selection for assistance requests.
- Manual volunteer location sharing.
- Nearby volunteer discovery with distance information.
- Location-aware volunteer assignment.
- Map-based task and shelter locations.
- Google Maps directions integration.

### 5. Shelter Management
- Organizations can register shelters.
- Administrators can review and verify shelter submissions.
- Shelter capacity and availability management.
- Location-based shelter information.

### 6. Accommodation Management
- Citizens can browse available shelters.
- Citizens can submit accommodation requests.
- Citizens can view and manage their pending requests.
- Organizations can review, accept, reject, and complete accommodation requests.

### 7. Organization Management
- Citizens can apply to register as relief organizations.
- Administrators can review organization applications.
- Approved organizations gain access to organization functionalities.
- Organizations can coordinate assistance requests and volunteers.

### 8. Notifications
- In-app notification system.
- Notifications for important application and task updates.
- Notification access through the application dashboard.

### 9. Administrative Dashboard
- Overview of platform activities.
- User management.
- Organization application review.
- Volunteer application review.
- Shelter verification.
- Administrative control over platform operations.

## User Roles

ResQLink supports four primary user roles:

| Role | Responsibilities |
|---|---|
| Citizen | Submit assistance and accommodation requests, manage profile, and apply to become a volunteer or organization. |
| Volunteer | View assigned tasks, accept or reject assignments, update task progress, and view task history. |
| Organization | Manage assistance requests, coordinate volunteers, register shelters, and handle accommodation requests. |
| Administrator | Manage users, review applications, verify shelters, and oversee platform operations. |

## Technology Stack

### Mobile Application
- React Native
- Expo SDK 58
- Expo Router
- TypeScript
- React 19
- React Native Maps
- Expo Location
- Expo Image Picker
- Expo Vector Icons

### Backend
- Node.js
- Express.js 5
- MongoDB
- MongoDB Native Driver
- Better Auth
- JSON Web Tokens (JWT)

### Additional Services
- Vercel – Backend deployment
- ImageBB – Profile image hosting
- Google Maps – Location and navigation integration

## Project Architecture

ResQLink follows a client-server architecture.

**Mobile Application**

The React Native application provides the user interface and communicates with the backend through authenticated HTTP requests.

**Backend API**

The Express.js server handles authentication, authorization, business logic, and database operations.

**Database**

MongoDB stores user accounts, assistance requests, volunteer applications, organization applications, shelters, accommodation requests, notifications, and related records.

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git
- Expo Go or an Android development environment
- MongoDB database access

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd <YOUR_PROJECT_DIRECTORY>
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the mobile application's root directory.

```env
EXPO_PUBLIC_API_URL=<YOUR_BACKEND_API_URL>
```

For backend environment variables, refer to the server's `.env.example` file and configure the required MongoDB, Better Auth, JWT, and other service credentials.

Never commit secret keys or environment files containing credentials.

### 4. Start the Development Server

```bash
npx expo start
```

Use Expo Go or an appropriate development build to open the application.

## Backend Deployment

The ResQLink backend is deployed using Vercel.

Configure the production backend URL in the mobile application's environment:

```env
EXPO_PUBLIC_API_URL=https://server-xi-hazel-19.vercel.app
```

Ensure that all required production environment variables are configured in the Vercel project settings.

## Security

- JWT-based authentication for protected API endpoints.
- Role-based authorization for restricted operations.
- Server-side validation of incoming requests.
- Protected administrative operations.
- Environment-based configuration for sensitive credentials.

## Future Improvements

Potential areas for further development include:

- Push notifications.
- Background location updates with appropriate user consent.
- More advanced emergency resource coordination.
- Expanded analytics and reporting.
- Additional deployment and distribution options.

## Project Status

**Development completed; production deployment preparation in progress.**

The backend has been deployed to Vercel. The mobile application is being prepared for production builds and release.

## License

This project is developed for educational and demonstration purposes. Add an appropriate open-source license if you intend to distribute the source code publicly.