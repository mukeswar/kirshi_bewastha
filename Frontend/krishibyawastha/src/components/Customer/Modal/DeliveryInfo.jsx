import React from "react";
import { X, MapPin, Phone, MapPinned, User2, Calendar as CalendarIcon } from "lucide-react";
import { Formik } from "formik";
import * as Yup from "yup";

const deliverySchema = Yup.object().shape({
    district: Yup.string().trim().required("District is required.").min(2, "District looks too short."),
    cityVillage: Yup.string().trim().required("City/Village is required.").min(2, "City/Village looks too short."),
    localityWardNo: Yup.string().trim().required("Locality / Ward No is required.").min(2, "Locality / Ward No looks too short."),
    contactName: Yup.string().trim().required("Contact name is required.").min(2, "Contact name looks too short."),
    contactPhone: Yup.string()
        .required("Phone number is required.")
        .matches(/^\d{10}$/, "Phone number must be exactly 10 digits."),
    preferredDeliveryDate: Yup.date()
        .nullable()
        .required("Preferred delivery date is required.")
        .typeError("Please select a valid date."),
});

export default function DeliveryInfoModal({
    open,
    loading = false,
    onClose,
    onConfirm,
    defaultValues,
}) {
    if (!open) return null;

    const initialValues = {
        district: defaultValues?.district || defaultValues?.deliveryInfo?.district || "",
        cityVillage: defaultValues?.cityVillage || defaultValues?.deliveryInfo?.cityVillage || "",
        localityWardNo:
            defaultValues?.localityWardNo || defaultValues?.deliveryInfo?.localityWardNo || "",
        contactName: defaultValues?.contactName || defaultValues?.deliveryInfo?.contactName || "",
        contactPhone: defaultValues?.contactPhone || defaultValues?.deliveryInfo?.contactPhone || "",
        // keep as YYYY-MM-DD for <input type="date">
        preferredDeliveryDate:
            defaultValues?.preferredDeliveryDate ||
            defaultValues?.deliveryInfo?.preferredDeliveryDate?.slice?.(0, 10) ||
            "",
    };

    const buildAddressString = (v) =>
        [v.localityWardNo, v.cityVillage, v.district]
            .map((s) => String(s || "").trim())
            .filter(Boolean)
            .join(", ");

    const todayYYYYMMDD = () => {
        const d = new Date();
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        return `${yyyy}-${mm}-${dd}`;
    };

    return (
        <div className="fixed inset-0 z-[999] flex items-center justify-center px-4">
            {/* Backdrop */}
            <button
                type="button"
                className="absolute inset-0 bg-black/40"
                onClick={() => !loading && onClose?.()}
                aria-label="Close modal backdrop"
            />

            {/* Modal */}
            <div className="relative w-full max-w-lg card p-5 md:p-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">Delivery Information</h3>
                        <p className="mt-1 text-sm text-gray-600">
                            Add your delivery location, contact details, and preferred date to place the order.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="w-10 h-10 rounded-xl border border-gray-200 bg-white inline-flex items-center justify-center hover:bg-gray-50"
                        onClick={() => !loading && onClose?.()}
                        disabled={loading}
                        aria-label="Close"
                    >
                        <X className="w-5 h-5 text-gray-700" />
                    </button>
                </div>

                <Formik
                    enableReinitialize
                    initialValues={initialValues}
                    validationSchema={deliverySchema}
                    onSubmit={(values) => {
                        const address = buildAddressString(values);

                        onConfirm?.({
                            deliveryInfo: {
                                // backend-friendly fields
                                address,
                                contactName: String(values.contactName).trim(),
                                contactPhone: String(values.contactPhone).trim(),
                                preferredDeliveryDate: values.preferredDeliveryDate, // YYYY-MM-DD

                                // structured fields (optional)
                                district: String(values.district).trim(),
                                cityVillage: String(values.cityVillage).trim(),
                                localityWardNo: String(values.localityWardNo).trim(),
                            },
                        });
                    }}
                >
                    {({
                        values,
                        errors,
                        touched,
                        handleChange,
                        handleBlur,
                        handleSubmit,
                        isValid,
                        dirty,
                        setFieldValue,
                    }) => {
                        const canSubmit = isValid && (dirty || !!values.contactPhone) && !loading;

                        return (
                            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                                {/* District */}
                                <div className="form-group">
                                    <label className="form-label">District</label>
                                    <div className="relative">
                                        <MapPinned className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                                        <input
                                            name="district"
                                            className="input-base pl-10"
                                            placeholder="e.g., Kathmandu"
                                            value={values.district}
                                            disabled={loading}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                        />
                                    </div>
                                    {touched.district && errors.district ? (
                                        <p className="mt-1 text-xs text-red-600">{errors.district}</p>
                                    ) : null}
                                </div>

                                {/* City / Village */}
                                <div className="form-group">
                                    <label className="form-label">City / Village</label>
                                    <div className="relative">
                                        <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                                        <input
                                            name="cityVillage"
                                            className="input-base pl-10"
                                            placeholder="e.g., Baneshwor / Dharan / Bhaktapur"
                                            value={values.cityVillage}
                                            disabled={loading}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                        />
                                    </div>
                                    {touched.cityVillage && errors.cityVillage ? (
                                        <p className="mt-1 text-xs text-red-600">{errors.cityVillage}</p>
                                    ) : null}
                                </div>

                                {/* Locality + Ward No */}
                                <div className="form-group">
                                    <label className="form-label">Locality / Ward No</label>
                                    <div className="relative">
                                        <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                                        <input
                                            name="localityWardNo"
                                            className="input-base pl-10"
                                            placeholder="e.g., Koteswor, Ward 32 (Near ABC Store)"
                                            value={values.localityWardNo}
                                            disabled={loading}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                        />
                                    </div>
                                    {touched.localityWardNo && errors.localityWardNo ? (
                                        <p className="mt-1 text-xs text-red-600">{errors.localityWardNo}</p>
                                    ) : null}
                                </div>

                                {/* ✅ Contact Name */}
                                <div className="form-group">
                                    <label className="form-label">Contact Name</label>
                                    <div className="relative">
                                        <User2 className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                                        <input
                                            name="contactName"
                                            className="input-base pl-10"
                                            placeholder="e.g., Ram Bahadur"
                                            value={values.contactName}
                                            disabled={loading}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                        />
                                    </div>
                                    {touched.contactName && errors.contactName ? (
                                        <p className="mt-1 text-xs text-red-600">{errors.contactName}</p>
                                    ) : null}
                                </div>

                                {/* Phone (10 digits only) */}
                                <div className="form-group">
                                    <label className="form-label">Contact Phone (10 digits)</label>
                                    <div className="relative">
                                        <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                                        <input
                                            name="contactPhone"
                                            className="input-base pl-10"
                                            placeholder="98XXXXXXXX"
                                            value={values.contactPhone}
                                            disabled={loading}
                                            inputMode="numeric"
                                            maxLength={10}
                                            onChange={(e) => {
                                                const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
                                                setFieldValue("contactPhone", digitsOnly);
                                            }}
                                            onBlur={handleBlur}
                                        />
                                    </div>
                                    {touched.contactPhone && errors.contactPhone ? (
                                        <p className="mt-1 text-xs text-red-600">{errors.contactPhone}</p>
                                    ) : null}
                                </div>

                                {/* ✅ Preferred Delivery Date */}
                                <div className="form-group">
                                    <label className="form-label">Preferred Delivery Date</label>
                                    <div className="relative">
                                        <CalendarIcon className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                                        <input
                                            type="date"
                                            name="preferredDeliveryDate"
                                            className="input-base pl-10"
                                            value={values.preferredDeliveryDate}
                                            disabled={loading}
                                            min={todayYYYYMMDD()}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                        />
                                    </div>
                                    {touched.preferredDeliveryDate && errors.preferredDeliveryDate ? (
                                        <p className="mt-1 text-xs text-red-600">{errors.preferredDeliveryDate}</p>
                                    ) : null}
                                    <p className="mt-1 text-[11px] text-gray-500">
                                        Select a date from today onwards.
                                    </p>
                                </div>

                                {/* Preview address string */}
                                <div className="rounded-2xl border border-gray-200 bg-white p-3 text-xs text-gray-700">
                                    <p className="font-semibold text-gray-900">Address preview</p>
                                    <p className="mt-1 text-gray-600">{buildAddressString(values) || "—"}</p>
                                </div>

                                {/* Actions */}
                                <div className="mt-2 flex items-center justify-end gap-3">
                                    <button
                                        type="button"
                                        className="btn-outline"
                                        onClick={() => !loading && onClose?.()}
                                        disabled={loading}
                                    >
                                        Cancel
                                    </button>

                                    <button type="submit" className="btn-primary" disabled={!canSubmit}>
                                        {loading ? "Placing..." : "Place Order"}
                                    </button>
                                </div>
                            </form>
                        );
                    }}
                </Formik>
            </div>
        </div>
    );
}
