// src/pages/Admin/AdminNotification.jsx
import React, { useMemo, useState } from "react";
import { Bell, Send, Users, User, CheckCircle2 } from "lucide-react";
import { toast } from "react-toastify";
import ConfirmModal from "../../components/common/ConfirmModal";

const cls = (...c) => c.filter(Boolean).join(" ");
const safeText = (v, f = "") => (v === null || v === undefined ? f : String(v));

export default function AdminNotification() {
    const [sendTo, setSendTo] = useState("all"); // all | farmers | buyers
    const [message, setMessage] = useState("");
    const [confirmOpen, setConfirmOpen] = useState(false);

    const charCount = message.length;

    const targetLabel = useMemo(() => {
        if (sendTo === "farmers") return "Farmers only";
        if (sendTo === "buyers") return "Buyers only";
        return "All Users (Farmers + Buyers)";
    }, [sendTo]);

    const targetIcon = useMemo(() => {
        if (sendTo === "farmers") return <User className="w-4 h-4 text-gray-400" />;
        if (sendTo === "buyers") return <User className="w-4 h-4 text-gray-400" />;
        return <Users className="w-4 h-4 text-gray-400" />;
    }, [sendTo]);

    const canSend = message.trim().length >= 5;

    const handleOpenConfirm = () => {
        if (!canSend) {
            toast.error("Please write a notification message (min 5 characters).");
            return;
        }
        setConfirmOpen(true);
    };

    const handleConfirmSend = () => {
        // ✅ Static operation (no backend): show real toast message
        const snippet = message.trim().slice(0, 70);
        toast.success(`Notification queued for ${targetLabel}: "${snippet}${message.trim().length > 70 ? "…" : ""}"`);
        setConfirmOpen(false);
        setMessage("");
        setSendTo("all");
    };

    return (
        <div className="space-y-6">
            {/* Title like screenshot */}
            <header>
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">Notifications</h1>
                <p className="mt-1 text-sm text-gray-500">सूचना - Send alerts and messages to users</p>
            </header>

            {/* Main card */}
            <div className="card overflow-hidden">
                {/* Card header */}
                <div className="px-4 md:px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                    <Bell className="w-5 h-5 text-red-500" />
                    <p className="text-sm font-semibold text-gray-900">Send New Notification</p>
                </div>

                <div className="px-4 md:px-6 py-5 space-y-4">
                    {/* Send To */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-2">Send To</label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2">{targetIcon}</span>
                            <select
                                className={cls(
                                    "w-full text-sm rounded-xl border border-gray-200 bg-gray-50 px-10 py-3 focus:outline-none focus:ring-1 focus:ring-emerald-400 focus:border-emerald-400"
                                )}
                                value={sendTo}
                                onChange={(e) => setSendTo(e.target.value)}
                            >
                                <option value="all">All Users (Farmers + Buyers)</option>
                                <option value="farmers">Farmers only</option>
                                <option value="buyers">Buyers only</option>
                            </select>
                        </div>
                    </div>

                    {/* Message */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-2">Notification Message</label>
                        <textarea
                            className="textarea-base !bg-gray-50 min-h-[110px]"
                            placeholder="Enter your notification message here..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            maxLength={500}
                        />
                        <p className="mt-2 text-xs text-gray-500">{charCount} characters</p>
                    </div>

                    {/* Info box */}
                    <div
                        className="rounded-2xl border p-4 text-sm"
                        style={{
                            borderColor: "rgba(0,174,66,0.18)",
                            backgroundColor: "rgba(0,174,66,0.08)",
                        }}
                    >
                        <div className="flex items-start gap-3">
                            <span className="w-9 h-9 rounded-xl bg-white border border-emerald-100 inline-flex items-center justify-center">
                                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            </span>

                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-900">Notifications will be sent via:</p>
                                <ul className="mt-2 text-sm text-gray-700 list-disc pl-5 space-y-1">
                                    <li>In-app notification bell</li>
                                    <li>Email to registered users</li>
                                    <li>SMS (for critical alerts)</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Send button */}
                    <button
                        type="button"
                        onClick={handleOpenConfirm}
                        className={cls(
                            "w-full rounded-xl py-3.5 text-sm font-semibold text-white flex items-center justify-center gap-2",
                            canSend ? "bg-red-700 hover:bg-red-800" : "bg-red-700/50 cursor-not-allowed"
                        )}
                        disabled={!canSend}
                    >
                        <Send className="w-4 h-4" />
                        Send Notification
                    </button>
                </div>
            </div>

            {/* Confirm modal */}
            {confirmOpen && (
                <ConfirmModal
                    title="Send notification?"
                    message={`Send this notification to ${targetLabel}?`}
                    confirmLabel="Yes, Send"
                    cancelLabel="Cancel"
                    onCancel={() => setConfirmOpen(false)}
                    onConfirm={handleConfirmSend}
                />
            )}
        </div>
    );
}
