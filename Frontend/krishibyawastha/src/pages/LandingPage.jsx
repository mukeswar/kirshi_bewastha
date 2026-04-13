// src/pages/LandingPage.jsx
import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import HeroPage from "./LandingPages/HeroPage";
import LastestPage from "./LandingPages/LastestPage";
import AboutPage from "./LandingPages/AboutPage";
import ContactPage from "./LandingPages/ContactPage";

export default function LandingPage() {
    const location = useLocation();
    const navigate = useNavigate();

    const [currentSection, setCurrentSection] = useState(
        location.pathname || "/"
    );
    const [isAutoScrolling, setIsAutoScrolling] = useState(false);

    // flag to know if a route change was triggered by scrollspy
    const scrollSpyNavRef = useRef(false);

    // ---------- 1) URL change -> scroll to section (for nav clicks) ----------
    useEffect(() => {
        const { pathname } = location;

        // If this navigation was triggered by scrollspy, DON'T scroll again.
        if (scrollSpyNavRef.current) {
            scrollSpyNavRef.current = false;
            return;
        }

        let timeoutId;
        let didScroll = false;

        if (pathname === "/") {
            didScroll = true;
            setIsAutoScrolling(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
            let targetId = null;
            if (pathname === "/latest") targetId = "latest-section";
            else if (pathname === "/about") targetId = "about-section";
            else if (pathname === "/contact") targetId = "contact-section";

            if (targetId) {
                const el = document.getElementById(targetId);
                if (el) {
                    didScroll = true;
                    setIsAutoScrolling(true);
                    el.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            }
        }

        // after scroll animation, re-enable scrollspy
        if (didScroll) {
            timeoutId = setTimeout(() => {
                setIsAutoScrolling(false);
            }, 700); // tweak if your smooth scroll is shorter/longer
        }

        return () => {
            if (timeoutId) clearTimeout(timeoutId);
        };
    }, [location.pathname]);

    // ---------- 2) Scrollspy: scroll -> update URL ----------
    useEffect(() => {
        const sections = [
            { id: "hero-section", path: "/" },
            { id: "latest-section", path: "/latest" },
            { id: "about-section", path: "/about" },
            { id: "contact-section", path: "/contact" },
        ];

        const handleScroll = () => {
            // Don't react while a nav-initiated smooth scroll is running
            if (isAutoScrolling) return;

            let closestPath = currentSection;
            let minDistance = Infinity;

            sections.forEach(({ id, path }) => {
                const el = document.getElementById(id);
                if (!el) return;

                const rect = el.getBoundingClientRect();
                const distance = Math.abs(rect.top); // distance from top of viewport

                if (distance < minDistance) {
                    minDistance = distance;
                    closestPath = path;
                }
            });

            if (closestPath !== currentSection) {
                setCurrentSection(closestPath);

                if (location.pathname !== closestPath) {
                    // mark that this navigation is coming from scrollspy
                    scrollSpyNavRef.current = true;
                    navigate(closestPath, { replace: true });
                }
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        // run once on mount to sync
        handleScroll();

        return () => window.removeEventListener("scroll", handleScroll);
    }, [currentSection, isAutoScrolling, location.pathname, navigate]);

    return (
        <>
            <HeroPage />
            <LastestPage />
            <AboutPage />
            <ContactPage />
        </>
    );
}
