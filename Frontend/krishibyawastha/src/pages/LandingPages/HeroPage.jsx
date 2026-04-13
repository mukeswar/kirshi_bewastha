import React, { useContext } from "react";
import { Leaf, ShoppingCart, ArrowRight, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import imageGrid1 from "../../assets/image/heropage/imagegrid1.png";
import imageGrid2 from "../../assets/image/heropage/imagegrid2.png";
import imageGrid3 from "../../assets/image/heropage/imagegrid3.png";
import imageGrid4 from "../../assets/image/heropage/imagegrid4.png";

import { AuthContext } from "../../auth/AuthProvider";

const HeroPage = () => {
    const navigate = useNavigate();
    const { isAuthenticated } = useContext(AuthContext);

    return (
        <section
            id="hero-section"
            className="w-full bg-[var(--bg-normal)]"
        >
            <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 py-10 md:py-14 lg:py-16 flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
                {/* LEFT: Image grid */}
                <div className="w-full lg:w-1/2 grid grid-cols-2 gap-4 md:gap-6 [perspective:1200px]">
                    {/* Top left – image 1 */}
                    <div className="group col-span-2 md:col-span-1 h-48 sm:h-56 md:h-64 rounded-3xl overflow-hidden bg-white shadow-lg border border-white/70 transform-gpu transition-all duration-500 hover:-translate-y-3 hover:-rotate-1 hover:shadow-2xl">
                        <img
                            src={imageGrid1}
                            alt="Krishi farming 1"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                    </div>

                    {/* Top right – image 2 */}
                    <div className="group col-span-2 md:col-span-1 h-48 sm:h-56 md:h-64 rounded-3xl overflow-hidden bg-white shadow-lg border border-white/70 transform-gpu transition-all duration-500 hover:-translate-y-3 hover:rotate-1 hover:shadow-2xl">
                        <img
                            src={imageGrid2}
                            alt="Krishi farming 2"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                    </div>

                    {/* Bottom left – image 3 */}
                    <div className="group col-span-2 md:col-span-1 h-40 sm:h-48 md:h-56 rounded-3xl overflow-hidden bg-white shadow-lg border border-white/70 transform-gpu transition-all duration-500 hover:-translate-y-3 hover:-rotate-2 hover:shadow-2xl">
                        <img
                            src={imageGrid3}
                            alt="Krishi farming 3"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                    </div>

                    {/* Bottom right – image 4 */}
                    <div className="group col-span-2 md:col-span-1 h-40 sm:h-48 md:h-56 rounded-3xl overflow-hidden bg-white shadow-lg border border-white/70 transform-gpu transition-all duration-500 hover:-translate-y-3 hover:rotate-2 hover:shadow-2xl">
                        <img
                            src={imageGrid4}
                            alt="Krishi farming 4"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                    </div>
                </div>

                {/* RIGHT: Text & CTAs */}
                <div className="w-full lg:w-1/2 space-y-5 md:space-y-6">
                    {/* Tag pill */}
                    <div className="inline-flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[var(--secondary)] shadow-sm">
                        <Leaf className="w-4 h-4 text-[var(--primary)]" />
                        <span>Connecting Farmers &amp; Customers</span>
                    </div>

                    {/* Title */}
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight">
                        <span className="block">Welcome to</span>
                        <span className="block text-[var(--primary)]">
                            Krishi Byawastha
                        </span>
                    </h1>

                    {/* Description */}
                    <p className="text-gray-600 max-w-xl text-sm sm:text-base">
                        Krishi Byawastha bridges the gap between local farmers and
                        customers. Discover fresh, organic produce directly from trusted
                        farmers across Nepal, monitored and supported by local authorities.
                    </p>

                    {/* Feature bullets */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm sm:text-base">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-[var(--primary)]" />
                            <span>Direct from farmers</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-[var(--primary)]" />
                            <span>Fresh and organic</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-[var(--primary)]" />
                            <span>Monitored by Govt.</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-[var(--primary)]" />
                            <span>Fair price for farmers</span>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                        {/* ✅ show only when NOT logged in */}
                        {!isAuthenticated && (
                            <button
                                className="btn-primary !px-6 !py-2.5 text-sm sm:text-base shadow-lg hover:shadow-[0_20px_40px_rgba(0,174,66,0.3)] transform-gpu hover:-translate-y-1 transition-all"
                                onClick={() => navigate("/register")}
                            >
                                <span>Lets Get Started</span>
                                <ArrowRight className="ml-2 w-4 h-4" />
                            </button>
                        )}

                        {/* ✅ if logged in, show My Cart with SAME design class */}
                        {isAuthenticated && (
                            <button
                                className="btn-primary !px-6 !py-2.5 text-sm sm:text-base shadow-lg hover:shadow-[0_20px_40px_rgba(0,174,66,0.3)] transform-gpu hover:-translate-y-1 transition-all"
                                onClick={() => navigate("/customer/cart")}
                            >
                                <span>My Cart</span>
                                <ArrowRight className="ml-2 w-4 h-4" />
                            </button>
                        )}

                        {/* ✅ always show browse products */}
                        <button
                            className="btn-outline !px-6 !py-2.5 text-sm sm:text-base shadow hover:shadow-lg transform-gpu hover:-translate-y-1 transition-all"
                            onClick={() => navigate("/all-products")}
                        >
                            <ShoppingCart className="mr-2 w-4 h-4 text-[var(--primary)]" />
                            <span>Browse Products</span>
                        </button>
                    </div>

                    {/* Stats */}
                    <div className="flex flex-wrap gap-8 pt-4 text-sm sm:text-base">
                        <div>
                            <p className="text-2xl sm:text-3xl font-semibold text-[var(--primary)]">
                                500+
                            </p>
                            <p className="text-gray-600 text-sm">Active Farmers</p>
                        </div>
                        <div>
                            <p className="text-2xl sm:text-3xl font-semibold text-[var(--primary)]">
                                1000+
                            </p>
                            <p className="text-gray-600 text-sm">Happy Customers</p>
                        </div>
                        <div>
                            <p className="text-2xl sm:text-3xl font-semibold text-[var(--primary)]">
                                200+
                            </p>
                            <p className="text-gray-600 text-sm">Crops Listed</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroPage;
