// src/pages/LandingPages/ContactPage.jsx
import React, { useContext, useMemo, useState } from "react";
import {
    MapPin,
    Phone,
    Mail,
    Clock,
    User,
    MessageSquare,
    LogIn,
    CheckCircle2,
} from "lucide-react";
import { toast } from "react-toastify";
import { AuthContext } from "../../auth/AuthProvider";

/* ---------- Reusable form components ---------- */

const InputField = ({
    label,
    name,
    type = "text",
    placeholder,
    required,
    icon: Icon,
    value,
    onChange,
    onBlur,
    error,
    touched,
    ...props
}) => {
    return (
        <div className="form-group">
            <label htmlFor={name} className="form-label">
                {label}
                {required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            <div className="relative">
                <input
                    id={name}
                    name={name}
                    type={type}
                    placeholder={placeholder}
                    className={`input-base ${Icon ? "pr-10" : ""} ${touched && error ? "border-red-300 focus:ring-red-200 focus:border-red-300" : ""
                        }`}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    {...props}
                />
                {Icon && (
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">
                        <Icon className="w-4 h-4" />
                    </span>
                )}
            </div>
            {touched && error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
        </div>
    );
};

const TextAreaField = ({
    label,
    name,
    placeholder,
    required,
    rows = 4,
    value,
    onChange,
    onBlur,
    error,
    touched,
    ...props
}) => {
    return (
        <div className="form-group">
            <label htmlFor={name} className="form-label">
                {label}
                {required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            <textarea
                id={name}
                name={name}
                rows={rows}
                placeholder={placeholder}
                className={`textarea-base ${touched && error ? "border-red-300 focus:ring-red-200 focus:border-red-300" : ""
                    }`}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                {...props}
            />
            {touched && error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
        </div>
    );
};

/* ---------- Contact info item ---------- */

const InfoItem = ({ icon: Icon, title, lines }) => (
    <div className="flex items-start gap-4">
        <div className="w-11 h-11 rounded-2xl bg-emerald-50 flex items-center justify-center text-[var(--primary)] shadow-sm">
            <Icon className="w-5 h-5" />
        </div>
        <div>
            <p className="font-medium text-sm md:text-base">{title}</p>
            {lines.map((line, idx) => (
                <p key={idx} className="text-xs md:text-sm text-gray-600 leading-relaxed">
                    {line}
                </p>
            ))}
        </div>
    </div>
);

/* ---------- Page component ---------- */

export default function ContactPage() {
    const { isAuthenticated, user } = useContext(AuthContext);

    const [values, setValues] = useState({
        fullName: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
        privacy: false,
    });

    const [touched, setTouched] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isEmailValid = useMemo(() => {
        const v = String(values.email || "").trim();
        if (!v) return false;
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    }, [values.email]);

    const errors = useMemo(() => {
        const e = {};
        if (!values.fullName.trim()) e.fullName = "Full name is required";
        if (!values.email.trim()) e.email = "Email is required";
        else if (!isEmailValid) e.email = "Enter a valid email";
        if (!values.phone.trim()) e.phone = "Phone number is required";
        if (!values.subject.trim()) e.subject = "Subject is required";
        if (!values.message.trim()) e.message = "Message is required";
        if (!values.privacy) e.privacy = "You must agree to the terms";
        return e;
    }, [values, isEmailValid]);

    const hasErrors = Object.keys(errors).length > 0;

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setValues((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleBlur = (e) => {
        const { name } = e.target;
        setTouched((prev) => ({ ...prev, [name]: true }));
    };

    const touchAll = () => {
        setTouched({
            fullName: true,
            email: true,
            phone: true,
            subject: true,
            message: true,
            privacy: true,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // ✅ Must be logged in
        if (!isAuthenticated) {
            toast.info("You need to login first to send a message.");
            return;
        }

        // ✅ Must agree to terms
        if (!values.privacy) {
            setTouched((p) => ({ ...p, privacy: true }));
            toast.warning("Please agree to the privacy policy and terms first.");
            return;
        }

        // ✅ Validate fields
        touchAll();
        if (hasErrors) {
            toast.error("Please fill all required fields correctly.");
            return;
        }

        // ✅ Static operation (no API) + real info toast
        try {
            setIsSubmitting(true);

            // You can later replace this with real API call.
            const displayName = user?.name || user?.username || "User";
            toast.success(`Message sent! Thanks, ${displayName}. We will contact you soon.`);

            // reset
            setValues({
                fullName: "",
                email: "",
                phone: "",
                subject: "",
                message: "",
                privacy: false,
            });
            setTouched({});
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section
            id="contact-section"
            className="w-full bg-[var(--bg-normal)] py-12 md:py-16 lg:py-20"
        >
            <div className="max-w-[1200px] mx-auto px-4 md:px-6">
                {/* Heading */}
                <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
                    <h1 className="text-2xl md:text-3xl lg:text-4xl mb-3">Get In Touch</h1>
                    <p className="text-gray-600 text-sm md:text-base">
                        Have a question about selling your crops or ordering fresh produce? Send us a
                        message and our support team will get back to you as soon as possible.
                    </p>

                    {/* Auth hint */}
                    <div className="mt-4 inline-flex items-center gap-2 text-xs md:text-sm rounded-2xl border border-gray-200 bg-white px-4 py-2">
                        {isAuthenticated ? (
                            <>
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                <span className="text-gray-700">
                                    You are logged in as{" "}
                                    <span className="font-semibold text-gray-900">
                                        {user?.username || user?.name || "User"}
                                    </span>
                                </span>
                            </>
                        ) : (
                            <>
                                <LogIn className="w-4 h-4 text-gray-500" />
                                <span className="text-gray-700">
                                    Login required to send a message.
                                </span>
                            </>
                        )}
                    </div>
                </div>

                {/* Main grid */}
                <div className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] gap-10 lg:gap-14 items-start">
                    {/* Left: contact info */}
                    <div className="space-y-8">
                        <div>
                            <h2 className="text-base md:text-lg font-semibold mb-2">
                                Contact Information
                            </h2>
                            <p className="text-xs md:text-sm text-gray-600 max-w-sm">
                                Reach out to us for platform support, partnership opportunities, or
                                general questions about KrishiByawastha.
                            </p>
                        </div>

                        <div className="space-y-6">
                            <InfoItem
                                icon={MapPin}
                                title="Address"
                                lines={["Kathmandu, Nepal", "Maitidevi - 44600"]}
                            />
                            <InfoItem
                                icon={Phone}
                                title="Phone"
                                lines={["+977-9800000000", "+977-44234567"]}
                            />
                            <InfoItem
                                icon={Mail}
                                title="Email"
                                lines={["info@krishibyawastha.com", "support@krishibyawastha.com"]}
                            />
                            <InfoItem
                                icon={Clock}
                                title="Working Hours"
                                lines={["Sun–Fri 9:00 AM – 6:00 PM", "Sat 9:00 AM – 12:00 PM"]}
                            />
                        </div>
                    </div>

                    {/* Right: form card */}
                    <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-6 md:p-8 lg:p-9 transform-gpu transition-all duration-500 hover:-translate-y-2 hover:shadow-xl">
                        <h2 className="text-base md:text-lg mb-5">Send us a Message</h2>

                        {/* If not logged in, keep form visible but prevent submit */}
                        {!isAuthenticated ? (
                            <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs md:text-sm text-amber-800">
                                You’re not logged in. Please login to send a message.
                            </div>
                        ) : null}

                        <form className="space-y-5" onSubmit={handleSubmit}>
                            {/* Row: name + email */}
                            <div className="grid md:grid-cols-2 gap-4 md:gap-5">
                                <InputField
                                    label="Full Name"
                                    name="fullName"
                                    placeholder="Enter full name"
                                    required
                                    icon={User}
                                    value={values.fullName}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    touched={touched.fullName}
                                    error={errors.fullName}
                                />
                                <InputField
                                    label="Email"
                                    name="email"
                                    type="email"
                                    placeholder="farmer@gmail.com"
                                    required
                                    icon={Mail}
                                    value={values.email}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    touched={touched.email}
                                    error={errors.email}
                                />
                            </div>

                            {/* Phone */}
                            <InputField
                                label="Phone Number"
                                name="phone"
                                placeholder="9810******"
                                required
                                value={values.phone}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                touched={touched.phone}
                                error={errors.phone}
                            />

                            {/* Subject */}
                            <InputField
                                label="Subject"
                                name="subject"
                                placeholder="Enter message subject"
                                required
                                value={values.subject}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                touched={touched.subject}
                                error={errors.subject}
                            />

                            {/* Message */}
                            <TextAreaField
                                label="Message"
                                name="message"
                                placeholder="Tell us how we can help you..."
                                required
                                rows={4}
                                value={values.message}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                touched={touched.message}
                                error={errors.message}
                            />

                            {/* Checkbox */}
                            <div className="mt-1">
                                <div className="flex items-start gap-3 text-xs md:text-sm text-gray-600">
                                    <input
                                        id="privacy"
                                        name="privacy"
                                        type="checkbox"
                                        checked={values.privacy}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        className={`mt-1 h-4 w-4 rounded border-gray-300 text-[var(--primary)] focus:ring-emerald-300 ${touched.privacy && errors.privacy ? "ring-1 ring-red-200" : ""
                                            }`}
                                    />
                                    <label htmlFor="privacy" className="leading-relaxed">
                                        I agree to the privacy policy and terms of service and consent to
                                        having my information used to respond to my enquiry.
                                    </label>
                                </div>
                                {touched.privacy && errors.privacy ? (
                                    <p className="mt-1 text-xs text-red-600">{errors.privacy}</p>
                                ) : null}
                            </div>

                            {/* Button */}
                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="btn-primary w-full justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    <MessageSquare className="w-4 h-4" />
                                    <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
                                </button>

                                {/* tiny hint */}
                                <p className="mt-2 text-[11px] text-gray-500">
                                    Tip: You must be logged in and agree to the terms to submit the form.
                                </p>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
}
