import { createBrowserRouter } from "react-router";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import PrivateRoutes from "@/pages/routes/PrivateRoutes";
import Dashboard from "@/pages/Dashboard";
import AcademicYear from "@/pages/settings/academic-year";
import UserManagementPage from "@/pages/users";
import Classes from "@/pages/academics/Classes";
import { Subjects } from "@/pages/academics/Subjects";
import Timetable from "@/pages/academics/Timetable";
import Exams from "@/pages/lms/Exams";
import Exam from "../lms/Exam";
import Attendance from "@/pages/academics/Attendance";
import Grades from "@/pages/academics/Grades";
import Fees from "@/pages/finance/Fees";
import Expenses from "@/pages/finance/Expenses";
import Salary from "@/pages/finance/Salary";
import Materials from "@/pages/lms/Materials";
import Notifications from "@/pages/Notifications";

export const router = createBrowserRouter([
  {
    children: [
      // public routes
      { index: true, element: <Home /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      {
        element: <PrivateRoutes />,
        children: [
          { path: "dashboard", element: <Dashboard /> },
          { path: "activities-log", element: <Dashboard /> },
          { path: "settings/academic-years", element: <AcademicYear /> },
          {
            path: "users/students",
            element: (
              <UserManagementPage
                role="student"
                title="Students"
                description="Manage student directory and class assignments."
              />
            ),
          },
          {
            path: "users/teachers",
            element: (
              <UserManagementPage
                role="teacher"
                title="Teachers"
                description="Manage teaching staff."
              />
            ),
          },
          {
            path: "users/parents",
            element: (
              <UserManagementPage
                role="parent"
                title="Parents"
                description="Manage Parents."
              />
            ),
          },
          {
            path: "users/admins",
            element: (
              <UserManagementPage
                role="admin"
                title="Admins"
                description="Manage Admins."
              />
            ),
          },
          { path: "classes", element: <Classes /> },
          { path: "subjects", element: <Subjects /> },
          { path: "timetable", element: <Timetable /> },
          { path: "attendance", element: <Attendance /> },
          { path: "grades", element: <Grades /> },
          { path: "finance/fees", element: <Fees /> },
          { path: "finance/expenses", element: <Expenses /> },
          { path: "finance/salary", element: <Salary /> },
          { path: "lms/exams", element: <Exams /> },
          { path: "lms/exams/:id", element: <Exam /> },
          { path: "lms/materials", element: <Materials /> },
          { path: "notifications", element: <Notifications /> },
        ],
      },
    ],
  },
]);
