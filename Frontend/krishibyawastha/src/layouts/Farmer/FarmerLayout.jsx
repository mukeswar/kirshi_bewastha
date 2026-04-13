// src/layouts/FarmerLayout.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import FarmerHeader from "./FarmerHeader";
import FarmerSidebar from "./FarmerSidebar";

export default function FarmerLayout() {
    return (
        <div className="font-Inter min-h-screen bg-[var(--bg-normal)] flex flex-col">
            {/* Header spans full width */}
            <FarmerHeader />

            {/* Below header: sidebar + main content */}
            <div className="flex flex-1">
                {/* Sidebar panel */}
                <FarmerSidebar />

                {/* Right side: page content + footer */}
                <div className="flex flex-col flex-1">
                    <main className="flex-1 overflow-y-auto bg-gray-50 p-6 sm:p-8">
                        <Outlet />
                    </main>
                </div>
            </div>
        </div>
    );
}
