"use client";

import { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Toast from "@/components/ui/Toast";
import HomePage from "@/components/sections/HomePage";
import DashboardPage from "@/components/sections/DashboardPage";
import RecyclePage from "@/components/sections/RecyclePage";
import LocatorPage from "@/components/sections/LocatorPage";
import SubmitPage from "@/components/sections/SubmitPage";
import LoginPage from "@/components/sections/LoginPage";

type PageId = "home" | "dashboard" | "recycle" | "locator" | "submit" | "login";

export default function Page() {
  const [activePage, setActivePage] = useState<PageId>("home");

  const navigate = (page: string) => {
    setActivePage(page as PageId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
    
  return (
    <>
      <Navbar activePage={activePage} onNavigate={navigate} />
      {activePage === "home" && <HomePage onNavigate={navigate} />}
      {activePage === "dashboard" && <DashboardPage />}
      {activePage === "recycle" && <RecyclePage />}
      {activePage === "locator" && <LocatorPage />}
      {activePage === "submit" && <SubmitPage onNavigate={navigate} />}
      {activePage === "login" && <LoginPage onNavigate={navigate} />}
      <Toast /> 
    </>
  );
}
