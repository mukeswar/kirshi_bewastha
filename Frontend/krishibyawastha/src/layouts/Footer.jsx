// src/layouts/Footer.jsx (or wherever your Footer lives)
import { NavLink } from "react-router-dom";
import {
    MapPin,
    Phone,
    Mail,
    Facebook,
    Instagram,
    Twitter,
    Youtube,
} from "lucide-react";
import logo from "../assets/logo/krishilogo.png";

const Footer = () => {
    return (
        <footer className="bg-[#0b1220] text-gray-300 mt-10">
            <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 py-10 md:py-12">
                {/* Top grid */}
                <div className="grid gap-10 md:grid-cols-4">
                    {/* Brand + contact */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-[var(--primary)] flex items-center justify-center">
                                <img
                                    src={logo}
                                    alt="KrishiByawastha"
                                    className="w-7 h-7 object-contain"
                                />
                            </div>
                            <span className="text-lg md:text-xl font-semibold">
                                KrishiByawastha
                            </span>
                        </div>

                        <p className="text-sm text-gray-400 max-w-xs">
                            Connecting farmers directly with customers across Nepal. Building
                            a sustainable future for agriculture through technology.
                        </p>

                        <div className="space-y-2 text-sm text-gray-400">
                            <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-[var(--primary)]" />
                                <span>Kathmandu, Nepal</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4 text-[var(--primary)]" />
                                <span>+977-1-4000000</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4 text-[var(--primary)]" />
                                <span>info@krishibyawastha.com</span>
                            </div>
                        </div>

                        {/* Socials (no real links yet) */}
                        <div className="flex gap-3 pt-2">
                            {[Facebook, Twitter, Instagram, Youtube].map((Icon, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
                                >
                                    <Icon className="w-4 h-4 text-gray-200" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="space-y-3 text-sm">
                        <h3 className="text-base font-semibold text-white">Quick Links</h3>
                        <ul className="space-y-2 text-gray-400">
                            <li>
                                <NavLink
                                    to="/about"
                                    className="hover:text-white transition-colors"
                                >
                                    About Us
                                </NavLink>
                            </li>
                            <li>
                                <span className="cursor-default text-gray-400">
                                    How It Works
                                </span>
                            </li>
                            <li>
                                <span className="cursor-default text-gray-400">Pricing</span>
                            </li>
                            <li>
                                <NavLink
                                    to="/contact"
                                    className="hover:text-white transition-colors"
                                >
                                    Contact
                                </NavLink>
                            </li>
                        </ul>
                    </div>

                    {/* For Farmers (static text for now) */}
                    <div className="space-y-3 text-sm">
                        <h3 className="text-base font-semibold text-white">For Farmers</h3>
                        <ul className="space-y-2 text-gray-400">
                            <li>
                                <span className="cursor-default">Sell Your Crops</span>
                            </li>
                            <li>
                                <span className="cursor-default">Farmer Dashboard</span>
                            </li>
                            <li>
                                <span className="cursor-default">Success Stories</span>
                            </li>
                            <li>
                                <span className="cursor-default">Support Center</span>
                            </li>
                        </ul>
                    </div>

                    {/* For Customers */}
                    <div className="space-y-3 text-sm">
                        <h3 className="text-base font-semibold text-white">
                            For Customers
                        </h3>
                        <ul className="space-y-2 text-gray-400">
                            <li>
                                <NavLink
                                    to="/latest"
                                    className="hover:text-white transition-colors"
                                >
                                    Browse Products
                                </NavLink>
                            </li>
                            <li>
                                <span className="cursor-default">How to Order</span>
                            </li>
                            <li>
                                <span className="cursor-default">Quality Assurance</span>
                            </li>
                            <li>
                                <span className="cursor-default">Delivery Info</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="mt-8 border-t border-white/10 pt-4 flex flex-col md:flex-row items-center justify-between gap-3 text-xs md:text-sm text-gray-500">
                    <p>© 2025 KrishiByawastha. All rights reserved.</p>
                    <div className="flex flex-wrap gap-4">
                        <button
                            type="button"
                            className="hover:text-gray-200 transition-colors"
                        >
                            Privacy Policy
                        </button>
                        <button
                            type="button"
                            className="hover:text-gray-200 transition-colors"
                        >
                            Terms of Service
                        </button>
                        <button
                            type="button"
                            className="hover:text-gray-200 transition-colors"
                        >
                            Cookie Policy
                        </button>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
