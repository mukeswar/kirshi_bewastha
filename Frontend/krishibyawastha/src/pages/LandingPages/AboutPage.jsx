import React from "react";
import { Leaf, Handshake, ShieldCheck, LineChart } from "lucide-react";

const featureCards = [
    {
        title: "Direct Connection",
        description:
            "Customers buy directly from verified farmers, reducing middlemen and ensuring fair earnings at the source.",
        icon: Handshake,
    },
    {
        title: "Fresh and Organic",
        description:
            "Products are listed straight from the field with harvest dates and quality labels for full transparency.",
        icon: Leaf,
    },
    {
        title: "Trusted Platform",
        description:
            "Every farmer profile is KYC-verified and monitored, so buyers can trust who they are purchasing from.",
        icon: ShieldCheck,
    },
    {
        title: "Fair Pricing",
        description:
            "Dynamic pricing tools help farmers set fair, competitive prices while keeping produce affordable for families.",
        icon: LineChart,
    },
];

export default function AboutPage() {
    return (
        <section
            id="about-section"
            className="w-full bg-[var(--bg-normal)] py-12 md:py-16 lg:py-20"
        >
            <div className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-12 lg:space-y-16">
                {/* Top section: intro + feature cards */}
                <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
                    {/* Left: text content */}
                    <div>
                        {/* Tag pill */}
                        <div className="inline-flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[var(--secondary)] shadow-sm mb-4">
                            <Leaf className="w-4 h-4 text-[var(--primary)]" />
                            <span>About KrishiByawastha</span>
                        </div>

                        <h1 className="text-2xl md:text-3xl lg:text-4xl leading-snug mb-4">
                            Empowering Agriculture Through Technology
                        </h1>

                        <p className="text-gray-600 text-sm md:text-base mb-3">
                            KrishiByawastha is a digital marketplace that connects local
                            farmers directly with homes, hotels, and retailers across Nepal.
                            Our goal is to make it easier for farmers to sell their produce
                            at fair prices while customers enjoy fresh, traceable food.
                        </p>

                        <p className="text-gray-600 text-sm md:text-base mb-3">
                            Farmers can list crops, manage stock, and track orders in real
                            time. Customers can compare products, check farmer profiles, and
                            place secure orders from anywhere.
                        </p>

                        <p className="text-gray-600 text-sm md:text-base">
                            By combining simple technology with local agricultural knowledge,
                            KrishiByawastha helps reduce waste, improve income stability for
                            farmers, and bring healthier food to Nepali households.
                        </p>
                    </div>

                    {/* Right: 2x2 feature cards with 3D hover */}
                    <div className="grid sm:grid-cols-2 gap-6 [perspective:1200px]">
                        {featureCards.map(({ title, description, icon: Icon }) => (
                            <div
                                key={title}
                                className="card group flex flex-col items-center text-center p-6 md:p-7 shadow-md transform-gpu transition-all duration-500 hover:-translate-y-3 hover:-rotate-1 hover:shadow-2xl"
                            >
                                <div className="mb-4 flex items-center justify-center w-12 h-12 rounded-2xl bg-[var(--primary)] text-white shadow-md group-hover:shadow-lg transform-gpu group-hover:-translate-y-1 transition-all duration-500">
                                    <Icon className="w-6 h-6" />
                                </div>
                                <h3 className="text-sm md:text-base font-semibold mb-2">
                                    {title}
                                </h3>
                                <p className="text-xs md:text-sm text-gray-500">
                                    {description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Middle: stats row with subtle hover cards */}
                <div className="grid sm:grid-cols-2 gap-10 md:gap-16">
                    <div className="card transform-gpu transition-all duration-500 hover:-translate-y-2 hover:shadow-xl p-6 md:p-7 bg-white/70">
                        <p className="text-2xl md:text-3xl font-semibold text-[var(--primary)]">
                            100% Verified Farmers
                        </p>
                        <p className="text-sm md:text-base text-gray-600 mt-1">
                            Every farmer on KrishiByawastha is identity-checked and approved,
                            ensuring genuine producers and trustworthy listings.
                        </p>
                    </div>

                    <div className="card transform-gpu transition-all duration-500 hover:-translate-y-2 hover:shadow-xl p-6 md:p-7 bg-white/70">
                        <p className="text-2xl md:text-3xl font-semibold text-[var(--primary)]">
                            24/7 Platform Access
                        </p>
                        <p className="text-sm md:text-base text-gray-600 mt-1">
                            Customers can browse crops, compare prices, and place orders
                            anytime whether from villages or cities on web or mobile.
                        </p>
                    </div>
                </div>

                {/* Bottom: mission banner with lift on hover */}
                <div className="bg-emerald-50 border border-emerald-100 rounded-3xl px-6 py-10 md:px-10 md:py-12 text-center shadow-md transform-gpu transition-all duration-500 hover:-translate-y-2 hover:shadow-xl">
                    <h2 className="text-xl md:text-2xl mb-3">
                        Our Mission
                    </h2>
                    <p className="text-gray-600 text-sm md:text-base max-w-3xl mx-auto">
                        Our mission is to build a transparent and inclusive agricultural
                        ecosystem where farmers are fairly rewarded for their work and
                        customers can trust every item in their basket. By digitizing local
                        supply chains, we aim to reduce post-harvest losses, stabilize
                        farmer income, and make fresh, healthy food accessible to every
                        Nepali household.
                    </p>
                </div>
            </div>
        </section>
    );
}
