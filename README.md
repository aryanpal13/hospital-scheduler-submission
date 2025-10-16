*** Hospital Appointment Scheduler - Frontend Challenge ***

This project is a frontend application for a hospital appointment scheduling system, built as a solution to a frontend engineering challenge. The interface allows front desk staff to view daily and weekly schedules for multiple doctors, with a clean separation of concerns, a robust component architecture, and a focus on code quality.

###  🎥 Live Demo / Screencast
Live Link: https://hospital-scheduler-submission.vercel.app/
Loom Video Link: https://www.loom.com/share/792f4afa69cd4e69b3f85c0ef35e3da3?sid=c657e443-00e6-4bc1-a31f-317346a51a5f



### ✨ Features
Day & Week Calendar Views: Seamlessly toggle between a detailed daily timeline and a 7-day weekly grid.

Dynamic Doctor Filtering: Select a doctor from a dropdown to view their specific schedule.

Intelligent Overlap Handling: The Day View gracefully handles overlapping appointments by arranging them into dynamic columns.

Current Time Indicator: A real-time red line on the Day View shows the current time for easy reference.

Responsive Design: The layout is optimized for both desktop and mobile viewing.

Clear UI States: Includes loading spinners and empty state messages for a smooth user experience.

### 🛠️ Tech Stack
Framework: Next.js 14 (App Router)

Language: TypeScript

Styling: Tailwind CSS

Date Management: date-fns

Icons: Lucide React

### 🏛️ Architecture Decisions
The architecture was designed to be clean, scalable, and maintainable, with a strong emphasis on the separation of concerns.

1. Service Layer (/services)
To decouple data fetching from the rest of the application, a dedicated appointmentService was created. This service is responsible for all interactions with the data source (in this case, the mock data). This pattern makes the application highly adaptable; if we were to switch from mock data to a real REST API, only the service layer would need to be updated, with no changes required in the UI components or hooks.

2. Headless Hooks (/hooks)
Business logic and state management are encapsulated within the useAppointments custom hook. This "headless" approach offers several advantages:

Decoupling: The main ScheduleView component is not cluttered with data-fetching logic, state management, or data transformation. It simply calls the hook and receives the data it needs.

Reusability: The same hook could be used in other parts of the application (e.g., a dashboard page) without duplicating code.

Testability: The hook can be tested in isolation, separate from the UI components.

3. Component-Based UI (/components)
The UI is built from a set of composable and reusable React components. The structure promotes a clear hierarchy where parent components manage state and pass data down to "dumb" child components that are only responsible for rendering.

Container Component: ScheduleView.tsx acts as the primary container, orchestrating the state, controls, and which calendar view is displayed.

Presentational Components: DayView.tsx and WeekView.tsx are specialized components that receive data as props and are solely focused on rendering their respective calendar layouts.

UI Primitives: Smaller components like DoctorSelector.tsx and AppointmentCard.tsx are highly reusable and maintain a consistent look and feel.

### 📁 Component Structure
The component hierarchy is organized to ensure a clear and logical flow of data from the top-level container down to the individual UI elements.

app/schedule/page.tsx         # Entry point, manages top-level state
└── ScheduleView.tsx          # Main orchestrator component
    ├── DoctorSelector.tsx    # Dropdown for selecting a doctor
    ├── DateNavigator         # (Internal component for date controls)
    ├── EmptyState            # (Internal component for loading/error states)
    │
    ├── DayView.tsx           # (Rendered conditionally)
    │   └── AppointmentCard.tsx
    │
    └── WeekView.tsx          # (Rendered conditionally)
        └── AppointmentCard.tsx
### ⚖️ Trade-offs & Future Improvements
Given the 3-4 hour time constraint, certain trade-offs were made. With more time, I would address the following:

State Management: For this challenge, state is managed in the main page.tsx and passed down as props ("prop drilling"). This is effective for a small application, but for a larger system, I would implement a more robust state management solution like Zustand or React Context to avoid passing state and callbacks through multiple layers of components.

Code Duplication: The generateTimeSlots utility function is currently defined in both DayView.tsx and WeekView.tsx. This should be extracted into a shared app/utils/dateUtils.ts file to adhere to the DRY (Don't Repeat Yourself) principle.

Performance Optimization: While useMemo and useCallback are used, a calendar with thousands of appointments could face performance issues. For the DayView, I would explore UI virtualization to only render the time slots and appointments currently visible in the viewport.

Component Abstraction: The DateNavigator and EmptyState components are currently defined inside ScheduleView.tsx. These should be extracted into their own files under /components to become truly reusable components.

Accessibility: While basic semantic HTML is used, a production application would require a full accessibility pass, including ARIA labels for calendar controls and keyboard navigation for all interactive elements.

### 🚀 Getting Started
1. Install Dependencies
Clone the repository and install the necessary dependencies.

Bash

npm install
2. Run the Development Server
Start the Next.js development server.

Bash

npm run dev
The application will be available at http://localhost:3000/schedule.