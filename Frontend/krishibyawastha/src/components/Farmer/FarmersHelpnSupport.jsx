// src/pages/Farmer/FarmersHelpnSupport.jsx
import React, { useMemo, useState } from "react";
import { ChevronDown, Phone, Mail, MapPin, Headphones, Send } from "lucide-react";
import Footer from "../../layouts/Footer";

const cls = (...c) => c.filter(Boolean).join(" ");

export default function FarmersHelpnSupport() {
    const faqs = useMemo(
        () => [
            {
                qEn: "How to post a product?",
                qNp: "उत्पादन कसरी पोस्ट गर्ने?",
                aEn:
                    "Go to Products → Add Product. Fill name, category, unit, price, stock, and upload clear photos (2–4). Add harvest/packed date and a short quality note, then click Publish.",
                aNp:
                    "Products → Add Product मा जानुहोस्। नाम, श्रेणी, एकाइ, मूल्य, स्टक र स्पष्ट फोटो (२–४) राख्नुहोस्। कटाइ/प्याकिङ मिति र छोटो गुणस्तर विवरण लेखेर Publish थिच्नुहोस्।",
            },
            {
                qEn: "How to track an order?",
                qNp: "अर्डर कसरी ट्र्याक गर्ने?",
                aEn:
                    "Open Orders page and check Status: Pending → Accepted → Processing → Delivered. Click View to see delivery details and bargain messages. Update status on time for trust.",
                aNp:
                    "Orders पेजमा Status हेर्नुहोस्: Pending → Accepted → Processing → Delivered। View थिचेर डेलिभरी विवरण र bargain सन्देश हेर्नुहोस्। समयमै status अपडेट गर्नुहोस्।",
            },
            {
                qEn: "Why was my product rejected?",
                qNp: "मेरो उत्पादन किन अस्वीकृत भयो?",
                aEn:
                    "Common reasons: unclear photos, missing price/unit, wrong category, incomplete description, or restricted items. Edit the product, fix the issue, then resubmit.",
                aNp:
                    "सामान्य कारण: अस्पष्ट फोटो, मूल्य/एकाइ नहुनु, गलत श्रेणी, अपूर्ण विवरण, वा प्रतिबन्धित वस्तु। उत्पादन Edit गरेर सुधार गर्नुहोस् अनि पुन: review का लागि पठाउनुहोस्।",
            },
            {
                qEn: "How do I negotiate with buyers?",
                qNp: "खरिददारसँग कसरी वार्ता गर्ने?",
                aEn:
                    "Use Counter Offer from order details. Offer a fair price per unit and add a short message (quality, available quantity, delivery time). Keep it polite and clear.",
                aNp:
                    "Order details बाट Counter Offer प्रयोग गर्नुहोस्। प्रति-एकाइ उचित मूल्य राख्नुहोस् र छोटो सन्देश (गुणस्तर, उपलब्ध मात्रा, डेलिभरी समय) लेख्नुहोस्। नम्र र स्पष्ट भाषा प्रयोग गर्नुहोस्।",
            },
            {
                qEn: "How do I view market prices?",
                qNp: "बजार मूल्य कसरी हेर्ने?",
                aEn:
                    "Go to Market Prices. Search crop name and filter by region. Compare your posted price with official/verified rates and adjust if needed.",
                aNp:
                    "Market Prices मा जानुहोस्। crop नाम search गर्नुहोस् र region filter गर्नुहोस्। आफ्नो posted price लाई आधिकारिक/verified rate सँग तुलना गरेर आवश्यक परे समायोजन गर्नुहोस्।",
            },
            {
                qEn: "How do I update my profile?",
                qNp: "आफ्नो प्रोफाइल कसरी अपडेट गर्ने?",
                aEn:
                    "Go to Profile → Edit. Update phone, address/municipality, and pickup details. Accurate info improves delivery success and buyer trust.",
                aNp:
                    "Profile → Edit मा जानुहोस्। फोन, ठेगाना/नगरपालिका र pickup विवरण अपडेट गर्नुहोस्। सही विवरणले डेलिभरी सफल हुने सम्भावना र विश्वास बढाउँछ।",
            },
        ],
        []
    );

    const [openIdx, setOpenIdx] = useState(0);
    const [form, setForm] = useState({ email: "", subject: "", message: "" });

    const onSubmit = (e) => {
        e.preventDefault();
        // Connect API later
        alert("Message prepared ✅ (connect API to actually send)");
        setForm({ email: "", subject: "", message: "" });
    };

    return (
        <>
        <div className="space-y-5">
            {/* ✅ Title + subtitle alignment like Market Prices */}
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
                        Help &amp; Support
                    </h1>
                    <p className="text-xs md:text-sm text-gray-500">
                        सहायता र समर्थन - Get help and contact support
                    </p>
                </div>
            </div>

            {/* ✅ Same layout style: Left content + Right cards */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* LEFT (FAQ + Form) */}
                <div className="lg:col-span-8 space-y-5">
                    {/* FAQ Card */}
                    <div className="card overflow-hidden">
                        <div className="px-4 md:px-6 py-3 border-b border-gray-100 flex items-center justify-between">
                            <p className="text-sm font-semibold text-gray-800">Frequently Asked Questions</p>
                            <p className="text-xs text-gray-500">{faqs.length} questions</p>
                        </div>

                        <div className="px-4 md:px-6 py-2">
                            <div className="divide-y divide-gray-100">
                                {faqs.map((f, idx) => {
                                    const isOpen = idx === openIdx;
                                    return (
                                        <div key={idx} className="py-3">
                                            <button
                                                type="button"
                                                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                                                className="w-full flex items-center justify-between gap-4 text-left"
                                            >
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-gray-900">
                                                        {f.qEn}
                                                    </p>
                                                    <p className="text-xs text-gray-500 mt-0.5">
                                                        {f.qNp}
                                                    </p>
                                                </div>

                                                <ChevronDown
                                                    className={cls(
                                                        "w-5 h-5 text-gray-400 transition-transform",
                                                        isOpen && "rotate-180"
                                                    )}
                                                />
                                            </button>

                                            {isOpen ? (
                                                <div className="mt-3 rounded-2xl border border-gray-100 bg-gray-50 p-4">
                                                    <p className="text-sm text-gray-800 leading-relaxed">{f.aEn}</p>
                                                    <p className="text-sm text-gray-700 leading-relaxed mt-3">{f.aNp}</p>
                                                </div>
                                            ) : null}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Contact Form Card */}
                    <div className="card overflow-hidden">
                        <div className="px-4 md:px-6 py-3 border-b border-gray-100 flex items-center justify-between">
                            <p className="text-sm font-semibold text-gray-800">Send a Message</p>
                            <p className="text-xs text-gray-500">सन्देश पठाउनुहोस्</p>
                        </div>

                        <div className="px-4 md:px-6 py-5">
                            <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4">
                                <div className="form-group">
                                    <label className="form-label">Email / इमेल</label>
                                    <input
                                        className="input-base"
                                        type="email"
                                        placeholder="you@example.com"
                                        value={form.email}
                                        onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Subject / विषय</label>
                                    <input
                                        className="input-base"
                                        type="text"
                                        placeholder="Order issue / Product review / Payment..."
                                        value={form.subject}
                                        onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Message / सन्देश</label>
                                    <textarea
                                        className="textarea-base"
                                        placeholder="Describe your issue clearly… (समस्या स्पष्ट रूपमा लेख्नुहोस्…)"
                                        value={form.message}
                                        onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                                        required
                                    />
                                </div>

                                <div className="flex items-center justify-end">
                                    <button type="submit" className="btn-primary !py-2 !px-4 text-sm flex items-center gap-2">
                                        <Send className="w-4 h-4" />
                                        <span>Send Message / पठाउनुहोस्</span>
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                {/* RIGHT (Contact cards) */}
                <div className="lg:col-span-4 space-y-5">
                    {/* Contact Support Team */}
                    <div className="card overflow-hidden">
                        <div className="px-4 md:px-6 py-3 border-b border-gray-100">
                            <p className="text-sm font-semibold text-gray-800">Contact Support Team</p>
                        </div>

                        <div className="px-4 md:px-6 py-5 space-y-4">
                            <div className="flex items-start gap-3">
                                <span className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100 inline-flex items-center justify-center shrink-0">
                                    <Phone className="w-5 h-5 text-[var(--primary)]" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-gray-600">Phone</p>
                                    <p className="text-sm font-semibold text-gray-900">+977 1-4211933</p>
                                    <p className="text-xs text-gray-500 mt-0.5">Mon-Fri, 9:00 AM - 5:00 PM</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <span className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100 inline-flex items-center justify-center shrink-0">
                                    <Mail className="w-5 h-5 text-[var(--primary)]" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-gray-600">Email</p>
                                    <p className="text-sm font-semibold text-gray-900 break-words">
                                        support@krishibyawastha.gov.np
                                    </p>
                                    <p className="text-xs text-gray-500 mt-0.5">Response within 24 hours</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <span className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100 inline-flex items-center justify-center shrink-0">
                                    <MapPin className="w-5 h-5 text-[var(--primary)]" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-gray-600">Office Address</p>
                                    <p className="text-sm font-semibold text-gray-900">Ministry of Agriculture</p>
                                    <p className="text-xs text-gray-500 mt-0.5">Singha Durbar, Kathmandu</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Need Immediate Help */}
                    <div className="card overflow-hidden bg-gradient-to-br from-emerald-50/70 via-white to-white border-emerald-100">
                        <div className="px-4 md:px-6 py-5">
                            <div className="flex items-start gap-3">
                                <span className="w-11 h-11 rounded-2xl bg-white border border-emerald-100 inline-flex items-center justify-center shrink-0">
                                    <Headphones className="w-5 h-5 text-[var(--primary)]" />
                                </span>

                                <div>
                                    <p className="text-sm font-semibold text-gray-900">Need Immediate Help?</p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Our support team is available to assist you with any questions or issues.
                                        <span className="block mt-1">तत्काल सहायता चाहिन्छ? हामीसँग सम्पर्क गर्नुहोस्।</span>
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="btn-primary w-full mt-4 !py-2.5 text-sm flex items-center justify-center gap-2 rounded-2xl"
                                onClick={() => window.open("tel:+97714211933")}
                            >
                                <Phone className="w-4 h-4" />
                                <span>Call Support Now</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <Footer />
        </>
    );
}
