import { NavLink } from "react-router-dom";

export default function Sidebar() {
  return (
    <div className="w-64 bg-white shadow-md fixed h-full p-6">
      <h2 className="text-xl font-bold mb-6 text-blue-600">
        AI Finance
      </h2>

      <nav className="flex flex-col gap-4">

        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            isActive
              ? "text-blue-600 font-semibold"
              : "hover:text-blue-500"
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/expenses"
          className={({ isActive }) =>
            isActive
              ? "text-blue-600 font-semibold"
              : "hover:text-blue-500"
          }
        >
          Expenses
        </NavLink>

        <NavLink
          to="/analytics"
          className={({ isActive }) =>
            isActive
              ? "text-blue-600 font-semibold"
              : "hover:text-blue-500"
          }
        >
          Analytics
        </NavLink>

        <NavLink
          to="/savings"
          className={({ isActive }) =>
            isActive
              ? "text-blue-600 font-semibold"
              : "hover:text-blue-500"
          }
        >
          Savings Plan
        </NavLink>

      </nav>
    </div>
  );
}
