// src/pages/Admin/AdminUser.jsx
import React, { useMemo, useState } from "react";
import {
    Search,
    UserCheck,
    UserX,
    ShieldCheck,
    ShieldOff,
    MapPin,
    Mail,
    Phone,
} from "lucide-react";
import { toast } from "react-toastify";
import ConfirmModal from "../../components/common/ConfirmModal";

const cls = (...c) => c.filter(Boolean).join(" ");

const USERS = [
    {
        id: 1,
        role: "farmer",
        name: "Ram Sharma",
        email: "ram.sharma@email.com",
        phone: "9851234567",
        location: "Chitwan",
        status: "active",
        verified: true,
        joined: "2025-01-15",
    },
    {
        id: 2,
        role: "farmer",
        name: "Sita Devi",
        email: "sita.devi@email.com",
        phone: "9851234568",
        location: "Jhapa",
        status: "active",
        verified: true,
        joined: "2025-02-20",
    },
    {
        id: 3,
        role: "farmer",
        name: "Hari Bahadur",
        email: "hari.bahadur@email.com",
        phone: "9851234569",
        location: "Kavre",
        status: "active",
        verified: false,
        joined: "2025-10-10",
    },
    {
        id: 4,
        role: "farmer",
        name: "Maya Thapa",
        email: "maya.thapa@email.com",
        phone: "9851234570",
        location: "Kathmandu",
        status: "blocked",
        verified: false,
        joined: "2025-09-05",
    },
    {
        id: 5,
        role: "buyer",
        name: "Ramesh Kumar",
        email: "ramesh@email.com",
        phone: "9811111111",
        location: "Lalitpur",
        status: "active",
        verified: true,
        joined: "2025-03-01",
    },
    {
        id: 6,
        role: "buyer",
        name: "Krishna Thapa",
        email: "krishna@email.com",
        phone: "9822222222",
        location: "Bhaktapur",
        status: "active",
        verified: false,
        joined: "2025-03-18",
    },
    {
        id: 7,
        role: "buyer",
        name: "Suman Rai",
        email: "suman@email.com",
        phone: "9833333333",
        location: "Dharan",
        status: "blocked",
        verified: false,
        joined: "2025-01-05",
    },
];

export default function AdminUser() {
    const [tab, setTab] = useState("farmer"); // farmer | buyer
    const [search, setSearch] = useState("");
    const [confirm, setConfirm] = useState(null); // { action, user }

    const filtered = useMemo(() => {
        return USERS.filter(
            (u) =>
                u.role === tab &&
                (u.name.toLowerCase().includes(search.toLowerCase()) ||
                    u.email.toLowerCase().includes(search.toLowerCase()) ||
                    u.location.toLowerCase().includes(search.toLowerCase()))
        );
    }, [tab, search]);

    const stats = useMemo(() => {
        const farmers = USERS.filter((u) => u.role === "farmer").length;
        const buyers = USERS.filter((u) => u.role === "buyer").length;
        const active = USERS.filter((u) => u.status === "active").length;
        const blocked = USERS.filter((u) => u.status === "blocked").length;
        return { farmers, buyers, active, blocked };
    }, []);

    const handleAction = () => {
        const { action, user } = confirm;

        if (action === "block") {
            toast.success(`User "${user.name}" has been blocked.`);
        }
        if (action === "unblock") {
            toast.success(`User "${user.name}" has been unblocked.`);
        }
        if (action === "verify") {
            toast.success(`User "${user.name}" has been verified.`);
        }

        setConfirm(null);
    };

    return (
        <div className="space-y-6">
            {/* Title */}
            <header>
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
                    User Management
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    प्रयोगकर्ता व्यवस्थापन - View, block, or verify users
                </p>
            </header>

            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Total Farmers" value={stats.farmers} color="text-emerald-600" />
                <StatCard label="Total Buyers" value={stats.buyers} color="text-blue-600" />
                <StatCard label="Active Users" value={stats.active} color="text-green-600" />
                <StatCard label="Blocked Users" value={stats.blocked} color="text-red-600" />
            </div>

            {/* Search */}
            <div className="card px-4 py-3 flex items-center gap-3">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                    className="flex-1 bg-transparent border-none outline-none text-sm"
                    placeholder="Search by name, email, or location…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* Table */}
            <div className="card overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                    <button
                        onClick={() => setTab("farmer")}
                        className={cls(
                            "px-4 py-1.5 rounded-full text-sm font-semibold",
                            tab === "farmer"
                                ? "bg-white border border-gray-200"
                                : "bg-gray-100 text-gray-500"
                        )}
                    >
                        Farmers ({stats.farmers})
                    </button>
                    <button
                        onClick={() => setTab("buyer")}
                        className={cls(
                            "px-4 py-1.5 rounded-full text-sm font-semibold",
                            tab === "buyer"
                                ? "bg-white border border-gray-200"
                                : "bg-gray-100 text-gray-500"
                        )}
                    >
                        Buyers ({stats.buyers})
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead>
                            <tr className="text-xs text-gray-500 border-b">
                                <th className="px-4 py-3 text-left">Name</th>
                                <th className="px-4 py-3 text-left">Email</th>
                                <th className="px-4 py-3 text-left">Phone</th>
                                <th className="px-4 py-3 text-left">Location</th>
                                <th className="px-4 py-3 text-left">Status</th>
                                <th className="px-4 py-3 text-left">Verified</th>
                                <th className="px-4 py-3 text-left">Join Date</th>
                                <th className="px-4 py-3 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((u, i) => (
                                <tr
                                    key={u.id}
                                    className={cls(
                                        "border-t",
                                        i % 2 === 1 ? "bg-gray-50/50" : "bg-white"
                                    )}
                                >
                                    <td className="px-4 py-3 font-medium text-gray-900">
                                        {u.name}
                                    </td>
                                    <td className="px-4 py-3 text-gray-700 flex items-center gap-2">
                                        <Mail className="w-4 h-4 text-gray-400" />
                                        {u.email}
                                    </td>
                                    <td className="px-4 py-3 text-gray-700 flex items-center gap-2">
                                        <Phone className="w-4 h-4 text-gray-400" />
                                        {u.phone}
                                    </td>
                                    <td className="px-4 py-3 text-gray-700 flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-emerald-500" />
                                        {u.location}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={cls(
                                                "badge-soft border",
                                                u.status === "active"
                                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                                    : "border-red-200 bg-red-50 text-red-700"
                                            )}
                                        >
                                            {u.status === "active" ? "Active" : "Blocked"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={cls(
                                                "badge-soft border",
                                                u.verified
                                                    ? "border-blue-200 bg-blue-50 text-blue-700"
                                                    : "border-gray-200 bg-gray-50 text-gray-700"
                                            )}
                                        >
                                            {u.verified ? "Verified" : "Not Verified"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-gray-500">
                                        {u.joined}
                                    </td>
                                    <td className="px-4 py-3 space-x-2">
                                        {!u.verified && (
                                            <button
                                                className="px-3 py-1.5 rounded-lg border border-blue-500 text-blue-600 text-xs"
                                                onClick={() =>
                                                    setConfirm({ action: "verify", user: u })
                                                }
                                            >
                                                <ShieldCheck className="w-3 h-3 inline mr-1" />
                                                Verify
                                            </button>
                                        )}
                                        {u.status === "active" ? (
                                            <button
                                                className="px-3 py-1.5 rounded-lg border border-red-500 text-red-600 text-xs"
                                                onClick={() =>
                                                    setConfirm({ action: "block", user: u })
                                                }
                                            >
                                                <UserX className="w-3 h-3 inline mr-1" />
                                                Block
                                            </button>
                                        ) : (
                                            <button
                                                className="px-3 py-1.5 rounded-lg border border-emerald-500 text-emerald-600 text-xs"
                                                onClick={() =>
                                                    setConfirm({ action: "unblock", user: u })
                                                }
                                            >
                                                <UserCheck className="w-3 h-3 inline mr-1" />
                                                Unblock
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}

                            {filtered.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className="px-6 py-10 text-center text-gray-500"
                                    >
                                        No users found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {confirm && (
                <ConfirmModal
                    title="Confirm action"
                    message={`Are you sure you want to ${confirm.action} "${confirm.user.name}"?`}
                    confirmLabel="Yes"
                    cancelLabel="Cancel"
                    onCancel={() => setConfirm(null)}
                    onConfirm={handleAction}
                />
            )}
        </div>
    );
}

function StatCard({ label, value, color }) {
    return (
        <div className="card p-4 text-center">
            <p className="text-xs text-gray-500">{label}</p>
            <p className={cls("mt-1 text-2xl font-semibold", color)}>{value}</p>
        </div>
    );
}
