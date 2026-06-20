import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { IconDashboard, IconBoard, IconLogout, IconUsers } from "./Icons";

const Sidebar = () => {
  const { user, logout } = useAuth();

  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark">T</div>
        <div className="sidebar-brand-text">TaskFlow</div>
      </div>

      <nav className="sidebar-nav">
        <NavLink
          to="/dashboard"
          className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
        >
          <IconDashboard />
          Dashboard
        </NavLink>
        <NavLink
          to="/board"
          className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
        >
          <IconBoard />
          Task Board
        </NavLink>
        <NavLink
          to="/team"
          className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
        >
          <IconUsers />
          Team
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.fullName}</div>
            <div className="sidebar-user-role">{user?.role}</div>
          </div>
        </div>
        <button className="sidebar-logout" onClick={logout}>
          <IconLogout />
          Sign out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
