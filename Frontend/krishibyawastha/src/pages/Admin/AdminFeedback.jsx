// src/pages/Admin/AdminFeedback.jsx
import React, { useMemo, useState } from "react";
import {
    Search,
    Filter,
    MessageSquareText,
    Eye,
    X,
    User,
    Calendar,
    Shield,
    Flag,
    ShieldAlert,
    CheckCircle2,
    Clock,
} from "lucide-react";
import { toast } from "react-toastify";
import ConfirmModal from "../../components/common/ConfirmModal";

const cls = (...c) => c.filter(Boolean).join(" ");
const safeText = (v, f = "—") => (v === null || v === undefined || v === "" ? f : v);

const formatDate = (d) => {
    if (!d) return "—";
    try {
        return new Date(d).toISOString().slice(0, 10);
    } catch {
        return "—";
    }
};

function StatCard({ title, value, accent = "text-gray-900" }) {
    return (
        <div className="card card-hover px-4 py-4 md:px-6 md:py-5">
            <p className="text-xs text-gray-500">{title}</p>
            <p className={cls("mt-1 text-2xl font-semibold", accent)}>{value}</p>
        </div>
    );
}

function Pill({ children, tone = "gray" }) {
    const map = {
        gray: "border-gray-200 bg-gray-50 text-gray-700",
        green: "border-emerald-200 bg-emerald-50 text-emerald-700",
        blue: "border-blue-200 bg-blue-50 text-blue-700",
        orange: "border-orange-200 bg-orange-50 text-orange-700",
        red: "border-red-200 bg-red-50 text-red-700",
    };
    return (
        <span className={cls("badge-soft border inline-flex items-center gap-1.5", map[tone] || map.gray)}>
            {children}
        </span>
    );
}

function ModalShell({ open, title, subtitle, onClose, children, footer }) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-[70]">
            <button
                type="button"
                onClick={onClose}
                className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
                aria-label="Close modal"
            />
            <div className="absolute left-1/2 top-1/2 w-[min(860px,94vw)] -translate-x-1/2 -translate-y-1/2">
                <div className="card p-5 md:p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900">{title}</p>
                            {subtitle ? <p className="mt-1 text-xs text-gray-500">{subtitle}</p> : null}
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-10 h-10 rounded-xl border border-gray-200 bg-white inline-flex items-center justify-center hover:bg-gray-50"
                            aria-label="Close"
                        >
                            <X className="w-5 h-5 text-gray-600" />
                        </button>
                    </div>

                    <div className="mt-5">{children}</div>

                    {footer ? <div className="mt-6 flex items-center justify-end gap-2">{footer}</div> : null}
                </div>
            </div>
        </div>
    );
}

export default function AdminFeedback() {
    // ✅ static data (UI only)
    const [items, setItems] = useState(() => [
        {
            id: 1,
            reportedBy: "Ram Sharma",
            role: "Farmer",
            issueType: "Payment Issue",
            priority: "High",
            date: "2025-11-06",
            status: "Pending",
            description: "Payout is not received after marking order delivered. Please check transaction status.",
            contact: { phone: "+977 98xxxxxxx", email: "ramsharma@example.com" },
        },
        {
            id: 2,
            reportedBy: "Ramesh Kumar",
            role: "Buyer",
            issueType: "Delivery Delay",
            priority: "High",
            date: "2025-11-05",
            status: "Pending",
            description: "Order is delayed beyond expected delivery window. Need update or refund option.",
            contact: { phone: "+977 98xxxxxxx", email: "ramesh@example.com" },
        },
        {
            id: 3,
            reportedBy: "Sita Adhikari",
            role: "Buyer",
            issueType: "Product Quality",
            priority: "Medium",
            date: "2025-11-04",
            status: "Resolved",
            description: "Vegetables quality not as described. Resolved with partial refund and apology.",
            contact: { phone: "+977 98xxxxxxx", email: "sita@example.com" },
        },
        {
            id: 4,
            reportedBy: "Hari Bahadur",
            role: "Farmer",
            issueType: "Account Access",
            priority: "Medium",
            date: "2025-11-03",
            status: "Resolved",
            description: "Unable to login after password reset. Resolved by resetting credentials and verifying phone.",
            contact: { phone: "+977 98xxxxxxx", email: "hari@example.com" },
        },
        {
            id: 5,
            reportedBy: "Krishna Thapa",
            role: "Buyer",
            issueType: "Pricing Error",
            priority: "Low",
            date: "2025-11-02",
            status: "Pending",
            description: "Price shown on listing differs from checkout price. Please verify pricing rules.",
            contact: { phone: "+977 98xxxxxxx", email: "krishna@example.com" },
        },
        {
            id: 6,
            reportedBy: "Maya Thapa",
            role: "Farmer",
            issueType: "Product Rejection",
            priority: "Medium",
            date: "2025-11-01",
            status: "Resolved",
            description: "Product rejected without clear reason. Resolved by providing moderation notes and steps.",
            contact: { phone: "+977 98xxxxxxx", email: "maya@example.com" },
        },
    ]);

    // filters/search
    const [searchInput, setSearchInput] = useState("");
    const [statusFilter, setStatusFilter] = useState(""); // "", "Pending", "Resolved"
    const [selected, setSelected] = useState(null);

    // modals
    const [viewOpen, setViewOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmMeta, setConfirmMeta] = useState(null); // { action, id }

    const derived = useMemo(() => {
        const q = (searchInput || "").trim().toLowerCase();
        let list = [...items];

        if (statusFilter) list = list.filter((x) => x.status === statusFilter);

        if (q) {
            list = list.filter((x) => {
                const hay = [
                    x.reportedBy,
                    x.role,
                    x.issueType,
                    x.priority,
                    x.status,
                    x.description,
                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();
                return hay.includes(q);
            });
        }

        const total = items.length;
        const pending = items.filter((x) => x.status === "Pending").length;
        const resolved = items.filter((x) => x.status === "Resolved").length;
        const high = items.filter((x) => String(x.priority).toLowerCase() === "high").length;

        return { list, total, pending, resolved, high };
    }, [items, searchInput, statusFilter]);

    const openView = (row) => {
        setSelected(row);
        setViewOpen(true);
    };

    const requestResolve = (id) => {
        setConfirmMeta({ action: "resolve", id });
        setConfirmOpen(true);
    };

    const requestReopen = (id) => {
        setConfirmMeta({ action: "reopen", id });
        setConfirmOpen(true);
    };

    const requestHighPriority = (id) => {
        setConfirmMeta({ action: "high", id });
        setConfirmOpen(true);
    };

    const handleConfirm = () => {
        if (!confirmMeta?.id) return;

        const { action, id } = confirmMeta;

        setItems((prev) => {
            const next = prev.map((x) => {
                if (x.id !== id) return x;

                if (action === "resolve") {
                    return { ...x, status: "Resolved" };
                }
                if (action === "reopen") {
                    return { ...x, status: "Pending" };
                }
                if (action === "high") {
                    return { ...x, priority: "High" };
                }
                return x;
            });
            return next;
        });

        const row = items.find((x) => x.id === id);

        if (action === "resolve") toast.success(`Complaint #${id} marked as Resolved.`);
        if (action === "reopen") toast.info(`Complaint #${id} moved back to Pending.`);
        if (action === "high") toast.warning(`Complaint #${id} set to High priority.`);

        // keep view modal synced if open
        if (selected?.id === id) {
            const updated = {
                ...selected,
                ...(action === "resolve" ? { status: "Resolved" } : null),
                ...(action === "reopen" ? { status: "Pending" } : null),
                ...(action === "high" ? { priority: "High" } : null),
            };
            setSelected(updated);
        }

        setConfirmOpen(false);
        setConfirmMeta(null);
    };

    const roleTone = (role) => (String(role).toLowerCase() === "farmer" ? "green" : "blue");
    const statusTone = (status) => (String(status).toLowerCase() === "resolved" ? "green" : "orange");
    const priorityTone = (p) => {
        const v = String(p).toLowerCase();
        if (v === "high") return "red";
        if (v === "medium") return "orange";
        return "blue";
    };

    return (
        <div className="space-y-6">
            {/* Title */}
            <header>
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
                    Feedback & Complaints
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    प्रतिक्रिया र गुनासो - Handle user-reported issues
                </p>
            </header>

            {/* Stats */}
            <section className="grid gap-4 md:grid-cols-4">
                <StatCard title="Total Complaints" value={derived.total} accent="text-gray-900" />
                <StatCard title="Pending" value={derived.pending} accent="text-orange-600" />
                <StatCard title="Resolved" value={derived.resolved} accent="text-emerald-600" />
                <StatCard title="High Priority" value={derived.high} accent="text-red-600" />
            </section>

            {/* Search + Filter row */}
            <div className="card px-4 py-3 md:px-5 md:py-3.5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                {/* Search */}
                <div className="flex items-center gap-3 flex-1">
                    <Search className="w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by user, issue type, or description..."
                        className="flex-1 border-none bg-transparent focus:ring-0 focus:outline-none text-sm"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                    />
                    {searchInput ? (
                        <button
                            type="button"
                            onClick={() => setSearchInput("")}
                            className="px-3 py-1.5 text-xs md:text-sm rounded-lg border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 flex items-center gap-1"
                            title="Clear search"
                        >
                            <X className="w-4 h-4" />
                            Clear
                        </button>
                    ) : null}
                </div>

                {/* Status filter */}
                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-gray-400" />
                    <select
                        className="text-xs md:text-sm rounded-lg border border-gray-200 bg-white px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-400 focus:border-emerald-400"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="">All Status</option>
                        <option value="Pending">Pending</option>
                        <option value="Resolved">Resolved</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="card overflow-hidden">
                {/* Header row */}
                <div className="px-4 md:px-6 py-3 border-b border-gray-100 flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-800">
                        Complaints List{" "}
                        <span className="font-normal text-gray-500">({derived.list.length})</span>
                    </p>

                    <p className="text-xs text-gray-500">
                        {statusFilter ? `Status: ${statusFilter}` : "All complaints"}
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead>
                            <tr className="text-xs text-gray-500 border-b border-gray-100">
                                <th className="text-left px-4 md:px-6 py-3 font-medium">ID</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium">Reported By</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium">Role</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium">Issue Type</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium">Priority</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium">Date</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium">Status</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {derived.list.map((row, index) => (
                                <tr
                                    key={row.id}
                                    className={cls(
                                        "border-t border-gray-100",
                                        index % 2 === 1 ? "bg-gray-50/40" : "bg-white"
                                    )}
                                >
                                    <td className="px-4 md:px-6 py-3 font-semibold text-gray-900">
                                        #{row.id}
                                    </td>

                                    <td className="px-4 md:px-6 py-3">
                                        <div className="flex items-center gap-2">
                                            <span className="w-7 h-7 rounded-full border border-gray-200 bg-white inline-flex items-center justify-center">
                                                <User className="w-4 h-4 text-gray-500" />
                                            </span>
                                            <span className="font-medium text-gray-900">{row.reportedBy}</span>
                                        </div>
                                    </td>

                                    <td className="px-4 md:px-6 py-3">
                                        <Pill tone={roleTone(row.role)}>{row.role}</Pill>
                                    </td>

                                    <td className="px-4 md:px-6 py-3 text-gray-900">
                                        {safeText(row.issueType)}
                                    </td>

                                    <td className="px-4 md:px-6 py-3">
                                        <Pill tone={priorityTone(row.priority)}>{row.priority}</Pill>
                                    </td>

                                    <td className="px-4 md:px-6 py-3 text-gray-600">
                                        {formatDate(row.date)}
                                    </td>

                                    <td className="px-4 md:px-6 py-3">
                                        <Pill tone={statusTone(row.status)}>{row.status}</Pill>
                                    </td>

                                    <td className="px-4 md:px-6 py-3">
                                        <button
                                            type="button"
                                            onClick={() => openView(row)}
                                            className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 flex items-center gap-2 text-xs md:text-sm"
                                        >
                                            <Eye className="w-4 h-4" />
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}

                            {derived.list.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className="px-4 md:px-6 py-10 text-center text-sm text-gray-500"
                                    >
                                        No complaints found. Try clearing filters or changing search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* View Modal */}
            <ModalShell
                open={viewOpen}
                onClose={() => {
                    setViewOpen(false);
                    setSelected(null);
                }}
                title={`Complaint #${selected?.id ?? ""}`}
                subtitle="Review details and take action"
                footer={
                    <>
                        {selected?.status === "Pending" ? (
                            <>
                                <button
                                    type="button"
                                    className="btn-outline"
                                    onClick={() => requestHighPriority(selected.id)}
                                >
                                    <Flag className="w-4 h-4 mr-2 inline-block" />
                                    Mark High Priority
                                </button>
                                <button
                                    type="button"
                                    className="btn-primary"
                                    onClick={() => requestResolve(selected.id)}
                                >
                                    <CheckCircle2 className="w-4 h-4 mr-2 inline-block" />
                                    Mark Resolved
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    className="btn-outline"
                                    onClick={() => requestReopen(selected.id)}
                                >
                                    <Clock className="w-4 h-4 mr-2 inline-block" />
                                    Reopen (Pending)
                                </button>
                                <button
                                    type="button"
                                    className="btn-primary"
                                    onClick={() => {
                                        toast.success(`Complaint #${selected.id} already resolved.`);
                                        setViewOpen(false);
                                        setSelected(null);
                                    }}
                                >
                                    <ShieldAlert className="w-4 h-4 mr-2 inline-block" />
                                    Close
                                </button>
                            </>
                        )}
                    </>
                }
            >
                <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                        <p className="text-xs text-gray-500 font-semibold flex items-center gap-2">
                            <MessageSquareText className="w-4 h-4 text-gray-400" />
                            Complaint Info
                        </p>

                        <div className="mt-3 space-y-2 text-sm">
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-gray-500">Issue</span>
                                <span className="font-semibold text-gray-900">{safeText(selected?.issueType)}</span>
                            </div>

                            <div className="flex items-center justify-between gap-3">
                                <span className="text-gray-500">Priority</span>
                                <Pill tone={priorityTone(selected?.priority)}>{safeText(selected?.priority)}</Pill>
                            </div>

                            <div className="flex items-center justify-between gap-3">
                                <span className="text-gray-500">Status</span>
                                <Pill tone={statusTone(selected?.status)}>{safeText(selected?.status)}</Pill>
                            </div>

                            <div className="flex items-center justify-between gap-3">
                                <span className="text-gray-500">Date</span>
                                <span className="font-semibold text-gray-900 flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-gray-400" />
                                    {formatDate(selected?.date)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                        <p className="text-xs text-gray-500 font-semibold flex items-center gap-2">
                            <Shield className="w-4 h-4 text-gray-400" />
                            Reporter
                        </p>

                        <div className="mt-3 space-y-2 text-sm">
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-gray-500">Name</span>
                                <span className="font-semibold text-gray-900">{safeText(selected?.reportedBy)}</span>
                            </div>

                            <div className="flex items-center justify-between gap-3">
                                <span className="text-gray-500">Role</span>
                                <Pill tone={roleTone(selected?.role)}>{safeText(selected?.role)}</Pill>
                            </div>

                            <div className="flex items-center justify-between gap-3">
                                <span className="text-gray-500">Email</span>
                                <span className="font-semibold text-gray-900">{safeText(selected?.contact?.email)}</span>
                            </div>

                            <div className="flex items-center justify-between gap-3">
                                <span className="text-gray-500">Phone</span>
                                <span className="font-semibold text-gray-900">{safeText(selected?.contact?.phone)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-4">
                    <p className="text-xs font-semibold text-gray-600">Description</p>
                    <p className="mt-2 text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                        {safeText(selected?.description, "No description provided.")}
                    </p>
                </div>
            </ModalShell>

            {/* Confirm Modal (static operations) */}
            {confirmOpen && (
                <ConfirmModal
                    title={
                        confirmMeta?.action === "resolve"
                            ? "Mark as resolved?"
                            : confirmMeta?.action === "reopen"
                                ? "Reopen complaint?"
                                : "Set high priority?"
                    }
                    message={
                        confirmMeta?.action === "resolve"
                            ? "This will mark the complaint as resolved and update the status."
                            : confirmMeta?.action === "reopen"
                                ? "This will move the complaint back to pending status."
                                : "This will set the complaint priority to High."
                    }
                    confirmLabel="Confirm"
                    cancelLabel="Cancel"
                    onCancel={() => {
                        setConfirmOpen(false);
                        setConfirmMeta(null);
                    }}
                    onConfirm={handleConfirm}
                />
            )}
        </div>
    );
}
