import React from 'react'
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import AdminFooter from './AdminFooter';
import { Outlet } from 'react-router-dom';

export default function AdminLayout() {
    return (
        <div className="font-Inter min-h-screen bg-[var(--bg-normal)] flex flex-col">
            <AdminHeader />

            <div className="flex flex-1">
                <AdminSidebar />
                <div className="flex flex-col flex-1">
                    <main className="flex-1 overflow-y-auto bg-gray-50 p-6 sm:p-8">
                        <Outlet />
                    </main>
                    <AdminFooter />
                </div>
            </div>
        </div>
    );
}
