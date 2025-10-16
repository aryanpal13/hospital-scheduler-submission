# Frontend Challenge Submission

**Candidate Name:** Aryan Pal
**Date:** 16/10/2025
**Time Spent:** 3.5-4 Hours

---

## ✅ Completed Features

Mark which features you completed:

### Core Features
- [✅] Day View calendar (time slots 8 AM - 6 PM)
- [✅] Week View calendar (7-day grid)
- [✅] Doctor selector dropdown
- [✅] Appointment rendering with correct positioning
- [✅] Color-coding by appointment type
- [✅] Service layer implementation
- [✅] Custom hooks (headless pattern)
- [✅] Component composition

### Bonus Features (if any)
- [✅] Current time indicator
- [✅] Responsive design (mobile-friendly)
- [✅] Empty states
- [✅] Loading states
- [✅] Error handling
- [ ] Appointment search/filter
- [ ] Dark mode
- [ ] Accessibility improvements
- [ ] Other: _________________

---

## 🏗️ Architecture Decisions

### Component Structure

app/schedule/page.tsx         # Entry point, manages top-level state
└── ScheduleView.tsx          # Main orchestrator component
    ├── DoctorSelector.tsx    # Dropdown for selecting a doctor
    ├── DateNavigator         # (Internal component for date controls)
    │
    ├── DayView.tsx           # (Rendered conditionally)
    │   └── AppointmentCard.tsx
    │
    └── WeekView.tsx          # (Rendered conditionally)
        └── AppointmentCard.tsx

### Why did you structure it this way?

I used a Container/Presentational pattern. ScheduleView acts as the main "container" or "orchestrator." It's responsible for fetching data (via the useAppointments hook) and managing the application's state (which doctor/date/view is selected).

It then passes this data down as props to the "presentational" components (DayView, WeekView). These components are only concerned with how to display the data they receive. This separation makes the codebase cleaner, easier to reason about, and simplifies testing.

---

### State Management

**What state management approach did you use?**
- [ ] useState + useEffect only
- [✅] Custom hooks (headless pattern)
- [ ] React Context
- [ ] External library (Redux, Zustand, etc.)
- [ ] Other: _________________

**Why did you choose this approach?**
The headless hook (useAppointments) was the core of my state management strategy for data fetching. It encapsulates all the logic for fetching and filtering appointments, managing loading/error states, and providing the data in a clean format. This keeps the UI components free of complex business logic.

For UI control state (like the selected doctor ID and date), I lifted the state up to the main page.tsx. This makes the ScheduleView a fully controlled component, which is a predictable and scalable pattern for this application's scope.

---

### Service Layer

**How did you structure your data access?**

I created a dedicated appointmentService.ts module that exports a set of pure functions. This acts as a data access layer, abstracting the source of the data (in this case, the mock file) from the rest of the application. This makes the code more modular and easy to adapt to a real API in the future.

**What methods did you implement in AppointmentService?**

- [ ] getAppointmentsByDoctor
- [ ] getAppointmentsByDoctorAndDate
- [✅] getAppointmentsByDoctorAndDateRange
- [✅] getPopulatedAppointment
- [✅] getAllDoctors
- [ ] Other: _________________

---

### Custom Hooks

**What custom hooks did you create?**

1. `useAppointments` - This hook is the brain of the data fetching logic. It accepts a doctorId and a date range, calls the appointmentService to get the relevant data, and returns a comprehensive state object: { appointments, doctor, doctors, loading, error }.
2. [Other hooks if any]

**How do they demonstrate the headless pattern?**

The useAppointments hook perfectly demonstrates the headless pattern by separating the "how" (logic) from the "what" (presentation). The ScheduleView component doesn't know or care how the appointments are fetched, filtered, or managed. It just calls useAppointments({ doctorId, date }) and gets back the data it needs to render. All the complexity of useEffect, state variables for loading/error, and data transformation is hidden away inside the hook, making the UI component clean and declarative.

---

## 🎨 UI/UX Decisions

### Calendar Rendering

**How did you generate time slots?**

I created a utility function generateTimeSlots that uses date-fns to loop from a configured start hour (8 AM) to an end hour (6 PM), creating an array of 30-minute TimeSlot objects for the given day.

**How did you position appointments in time slots?**

I used CSS position: absolute for all appointments.
    - In Day View, the top and height CSS properties are calculated dynamically in JavaScript based on the appointment's start time and duration, converted to pixel values.

    - In Week View, appointments are absolutely positioned within their corresponding <td> cell.

**How did you handle overlapping appointments?**

For the Day View, I implemented a column-packing algorithm.

1. Appointments for the day are sorted by start time.

2. The algorithm iterates through each appointment and places it into the first available "column" where it doesn't visually overlap with the last appointment in that column.

3. If no column is available, a new one is created.

4. Finally, the width and left CSS properties are calculated based on the appointment's assigned column and the total number of columns required for that overlapping block.

---

### Responsive Design

**Is your calendar mobile-friendly?**
- [✅] Yes, fully responsive
- [ ] Partially (some responsive elements)
- [ ] No (desktop only)

**What responsive strategies did you use?**

I used a combination of Tailwind CSS utilities:

    - Flexbox and Grid: Used extensively for layout, with responsive prefixes (sm:, lg:) to adjust layouts for different screen sizes (e.g., stacking controls vertically on mobile).

    - Horizontal Scroll: On the WeekView, the table is wrapped in a container with overflow-x-auto to allow horizontal scrolling on smaller screens, preventing UI breakage while keeping all data accessible.

---

## 🧪 Testing & Quality

### Code Quality

**Did you run these checks?**
- [✅] `npm run lint` - No errors
- [✅] `npm run type-check` - No TypeScript errors
- [✅] `npm run build` - Builds successfully
- [✅] Manual testing - All features work

### Testing Approach

**Did you write any tests?**
- [ ] Yes (describe below)
- [✅] No (ran out of time)

---

## 🤔 Assumptions Made

List any assumptions you made while implementing:

    1.   All appointment times in the mock data are valid and fall within the standard 8 AM - 6 PM working hours.

    2.   The primary user is the "Front Desk" staff, so providing a doctor selector by default is the correct user experience.

    3.   The mock data source is synchronous. The useAppointments hook is built to handle asynchronous fetching, but the service currently returns data immediately.

---

## ⚠️ Known Issues / Limitations

Be honest about any bugs or incomplete features:

1. The WeekView does not visually handle overlapping appointments; it will render them on top of each other within the same time slot cell.
2. The appointment-finding logic in WeekView only renders appointments that start exactly on a 30-minute boundary (e.g., 9:00, 9:30), potentially missing appointments that start at other times (e.g., 9:15).
3. I almost messed up because infinite rendering loop and the week view was just going on flickering continously.

---

## 🚀 Future Improvements

What would you add/improve given more time?

1. Performance Virtualization: For calendars with hundreds of appointments, I would implement virtualization (e.g., using @tanstack/virtual) on the Day View to only render the time slots that are visible in the viewport, dramatically improving performance.
2. Advanced State Management: For a larger application with more complex state, I would introduce a dedicated state management library like Zustand to avoid prop drilling and provide a more centralized state store.
3. Drag-and-Drop: Implement drag-and-drop functionality to allow users to reschedule appointments visually.
4. Enhanced Accessibility: Conduct a full accessibility audit, adding ARIA labels and ensuring robust keyboard navigation for all interactive calendar elements.

---

## 💭 Challenges & Learnings

### Biggest Challenge

The most challenging part was designing and implementing the layout algorithm for the Day View, specifically the logic to detect overlapping appointments and dynamically calculate their column position, width, and offset. It required careful state management and precise calculations to ensure the UI was both accurate and robust.

### What Did You Learn?

This challenge was a great reinforcement of the power of separating concerns in a React application. Seeing how cleanly the service, hook, and UI components integrated really highlighted the benefits of a well-planned architecture. It made tackling the complex calendar UI much more manageable.

### What Are You Most Proud Of?

I am most proud of the final implementation of the DayView. The overlap handling works smoothly and demonstrates a strong understanding of both algorithms and CSS layout. I'm also proud of the clean, maintainable architecture that underpins the entire application.

---

## 🎯 Trade-offs

### Time vs. Features

**Where did you spend most of your time?**

- [✅] Architecture/planning
- [ ] Day view implementation
- [✅] Week view implementation
- [ ] Styling/polish
- [ ] Refactoring
- [✅] Other: Debugging because of the infinite rendering issue because Next.js in not my go to Stack.

**What did you prioritize and why?**

I prioritized establishing a solid architecture (service, hook) first, as this is the foundation for a scalable application. Afterward, I dedicated the most time to the DayView, as its overlap-handling logic was the most complex and best demonstrated the core technical skills required by the challenge.

### Technical Trade-offs

**What technical trade-offs did you make?**

I chose to build the calendar layout logic from scratch rather than using a pre-built library like FullCalendar. While a library would have been faster, building it myself allowed me to demonstrate a deeper understanding of the underlying logic, state management, and CSS positioning required for such a complex component, which I felt was a key evaluation criterion of the challenge.

---

## 📚 Libraries & Tools Used

### Third-Party Libraries
Did you use any additional libraries beyond what was provided?

**Calendar/UI Libraries:**
- [ ] react-big-calendar
- [ ] FullCalendar
- [ ] shadcn/ui
- [ ] Radix UI
- [ ] Headless UI
- [ ] Other: _________________

**Utility Libraries:**
- [ ] lodash
- [ ] ramda
- [ ] Other: _________________

**Why did you choose these libraries?**

I opted not to use any additional libraries beyond date-fns (which was provided) to focus on solving the core architectural and logical challenges with fundamental React and TypeScript principles.

---

### AI Tools & Documentation

**AI Coding Assistants:**
- [✅] GitHub Copilot
- [ ] ChatGPT
- [✅] Claude
- [ ] Other: _________________

**How did you use AI tools?**

I used AI tools as a modern development partner. My process was as follows:
- Debugging & Refactoring: I pasted my code with TypeScript errors or logical bugs and asked for explanations and fixes. This was particularly helpful for complex type issues.
- Boilerplate & Documentation: I used it to generate initial boilerplate for components and to write documentation like the README.md and this submission file based on the completed code.
- Conceptual Sounding Board: I described my architectural approach (e.g., "I'm thinking of a service layer and a headless hook") to get feedback and validate that it aligned with modern best practices.

### All AI-generated code was carefully reviewed, understood, and often modified to fit the specific needs and conventions of the project. The core layout algorithm and architectural decisions were my own, with AI serving as a tool to accelerate implementation and debugging.

**Documentation & Resources:**
- [✅] React documentation
- [✅] Next.js documentation
- [✅] date-fns documentation
- [✅] TypeScript documentation
- [✅] Tailwind CSS documentation
- [ ] Library-specific documentation
- [✅] Stack Overflow / GitHub Issues
- [ ] Other: _________________

---

## 📝 Additional Notes

Thank you for the challenging and well-structured project. I enjoyed building it and feel that the final result is a strong demonstration of my skills in frontend architecture, TypeScript, and complex UI implementation.
