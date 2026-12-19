"use client";

import { useState, useEffect, useRef, useId } from "react";
import type { TVariant, TCategory, WeightUnit } from "@/types/common";
import { WEIGHT_UNITS } from "@/utils/weight";
import { X, Loader2, Plus, AlertTriangle, Upload, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { uploadToCloudinary } from "@/helpers/cloudinary.uploads";

const emptyVariant = (): TVariant => ({ name: "", sku: "", price: 0, stock: 0, weightUnit: "gm", isAvailable: true });

const emptyForm = () => ({
    name: "", slug: "", description: "", category: "", thumbnail: "",
    tags: "", status: "active" as "active" | "draft" | "archived", freeDelivery: false,
    variants: [emptyVariant()],
});

// Shared control styling: global `.input-field` + a visible focus ring (the global
// rule only changes the border colour) and a clear invalid state.
const control = (invalid?: boolean) =>
    `input-field focus:ring-2 ${invalid
        ? "border-red-400 focus:border-red-500 focus:ring-red-100 bg-red-50/30"
        : "focus:ring-[#B5451B]/20"}`;

function Field({
    id, label, error, hint, className, children,
}: {
    id: string; label: string; error?: string; hint?: string; className?: string; children: React.ReactNode;
}) {
    return (
        <div className={className}>
            <label htmlFor={id} className={`label ${error ? "!text-red-600" : ""}`}>{label}</label>
            {children}
            {error ? (
                <p id={`${id}-msg`} className="text-xs font-medium text-red-600 mt-1">{error}</p>
            ) : hint ? (
                <p id={`${id}-msg`} className="text-xs text-gray-400 mt-1">{hint}</p>
            ) : null}
        </div>
    );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
    return <h3 className="text-sm font-bold text-gray-900 pb-2 mb-4 border-b border-gray-100">{children}</h3>;
}

export function ProductModal({
    open, onClose, initial, onSave, saving, categoriesList
}: {
    open: boolean;
    onClose: () => void;
    initial: ReturnType<typeof emptyForm> | null;
    onSave: (data: ReturnType<typeof emptyForm>) => void;
    saving: boolean;
    categoriesList: TCategory[];
}) {
    const [form, setForm] = useState<ReturnType<typeof emptyForm>>(initial ?? emptyForm());
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState("");
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);
    const uid = useId();

    // Update form when initial changes (e.g., when Edit button is clicked)
    useEffect(() => {
        if (open) {
            setForm(initial ?? emptyForm());
            setErrors({});
            setUploadError("");
        }
    }, [open, initial]);

    // Esc closes the dialog (unless a save/upload is in flight)
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !saving && !uploading) onClose();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open, onClose, saving, uploading]);

    if (!open) return null;

    const isEdit = Boolean(initial?.name);
    const errorCount = Object.keys(errors).length;

    const setField = (k: string, v: unknown) => {
        setForm((f) => ({ ...f, [k]: v }));
        if (errors[k]) {
            setErrors(prev => {
                const next = { ...prev };
                delete next[k];
                return next;
            });
        }
    };

    const setVariant = (i: number, k: string, v: unknown) => {
        setForm((f) => {
            const vs = [...f.variants];
            vs[i] = { ...vs[i], [k]: v };
            return { ...f, variants: vs };
        });

        const errorKey = `variant_${i}_${k}`;
        if (errors[errorKey]) {
            setErrors(prev => {
                const next = { ...prev };
                delete next[errorKey];
                return next;
            });
        }
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!form.name.trim()) newErrors.name = "Product name is required";
        if (!form.category) newErrors.category = "Please select a category";
        if (!form.slug.trim()) newErrors.slug = "Slug is required";
        if (!form.description.trim()) newErrors.description = "Description is required";
        if (!form.thumbnail) newErrors.thumbnail = "Thumbnail image is required";

        form.variants.forEach((v, i) => {
            if (!v.name.trim()) newErrors[`variant_${i}_name`] = "Enter a variant name";
            if (!v.sku.trim()) newErrors[`variant_${i}_sku`] = "Enter a SKU";
            if (!v.price || v.price <= 0) newErrors[`variant_${i}_price`] = "Enter a price above 0";
            if (v.stock === undefined || v.stock <= 0) newErrors[`variant_${i}_stock`] = "Enter stock (at least 1)";
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = () => {
        if (validate()) {
            onSave(form);
            return;
        }
        // Bring the first invalid field into view and focus it
        requestAnimationFrame(() => {
            const el = bodyRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]');
            el?.scrollIntoView({ block: "center", behavior: "smooth" });
            el?.focus({ preventScroll: true });
        });
    };

    const addVariant = () => setForm((f) => ({ ...f, variants: [...f.variants, emptyVariant()] }));
    const removeVariant = (i: number) =>
        setForm((f) => ({ ...f, variants: f.variants.filter((_, idx) => idx !== i) }));

    const handleImageUpload = async (file: File) => {
        if (!file.type.startsWith("image/")) {
            setUploadError("Please choose an image file (JPG, PNG, WebP).");
            return;
        }
        try {
            setUploading(true);
            setUploadError("");
            const url = await uploadToCloudinary(file, 'product');
            setField("thumbnail", url);
        } catch (error: unknown) {
            setUploadError(error instanceof Error ? error.message : "Upload failed. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleImageUpload(file);
        e.target.value = "";
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleImageUpload(file);
    };

    const id = (name: string) => `${uid}-${name}`;
    const a11y = (name: string, invalid?: string) => ({
        id: id(name),
        "aria-invalid": invalid ? (true as const) : undefined,
        "aria-describedby": invalid ? `${id(name)}-msg` : undefined,
    });

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/50 backdrop-blur-sm">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={id("title")}
                className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] sm:max-h-[90vh] flex flex-col"
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-3 px-5 sm:px-6 py-4 border-b">
                    <div className="min-w-0">
                        <h2 id={id("title")} className="text-lg font-bold text-gray-900 leading-tight">
                            {isEdit ? "Edit Product" : "Create Product"}
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5 truncate">
                            {isEdit ? initial?.name : "Fill in the details, then add at least one variant."}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="w-9 h-9 -mr-1.5 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 flex-shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B5451B]"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                <div ref={bodyRef} className="overflow-y-auto flex-1 px-5 sm:px-6 py-5 space-y-7 text-left">

                    {/* ── Basic information ── */}
                    <section>
                        <SectionHeading>Basic information</SectionHeading>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Field id={id("name")} label="Product Name *" error={errors.name}>
                                    <input className={control(!!errors.name)} {...a11y("name", errors.name)}
                                        value={form.name}
                                        onChange={(e) => {
                                            setField("name", e.target.value);
                                            if (!initial?.slug) {
                                                setField("slug", e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
                                            }
                                        }} placeholder="e.g. Mustard Oil" />
                                </Field>
                                <Field id={id("category")} label="Category *" error={errors.category}>
                                    <select className={`${control(!!errors.category)} cursor-pointer`} {...a11y("category", errors.category)}
                                        value={form.category}
                                        onChange={(e) => setField("category", e.target.value)}>
                                        <option value="" disabled>Select a category</option>
                                        {categoriesList.map(c => (
                                            <option key={c._id} value={c._id}>{c.name}</option>
                                        ))}
                                    </select>
                                </Field>
                            </div>

                            <Field id={id("slug")} label="Slug *" error={errors.slug} hint="Used in the product URL — lowercase letters, numbers and hyphens.">
                                <input className={control(!!errors.slug)} {...a11y("slug", errors.slug)}
                                    value={form.slug}
                                    onChange={(e) => setField("slug", e.target.value)} placeholder="e.g. mustard-oil" />
                            </Field>

                            <Field id={id("description")} label="Description *" error={errors.description}>
                                <textarea className={`${control(!!errors.description)} min-h-[96px] resize-y`} {...a11y("description", errors.description)}
                                    value={form.description}
                                    onChange={(e) => setField("description", e.target.value)}
                                    placeholder="Product description..." />
                            </Field>
                        </div>
                    </section>

                    {/* ── Image & organisation ── */}
                    <section>
                        <SectionHeading>Image &amp; organisation</SectionHeading>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                            <div>
                                <span className={`label ${errors.thumbnail ? "!text-red-600" : ""}`}>Thumbnail *</span>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleFileChange}
                                    tabIndex={-1}
                                />
                                {form.thumbnail ? (
                                    <div className="relative group rounded-xl overflow-hidden border border-gray-200 w-full h-36">
                                        <Image
                                            src={form.thumbnail}
                                            alt="Product thumbnail"
                                            fill
                                            sizes="(min-width: 640px) 280px, 100vw"
                                            className="object-cover"
                                        />
                                        {/* Always visible on touch; reveal on hover/focus on desktop */}
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-2 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100">
                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="bg-white text-gray-800 text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                                            >
                                                <Upload className="w-3 h-3" /> Change
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setField("thumbnail", "")}
                                                className="bg-red-600 text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1 hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                                            >
                                                <X className="w-3 h-3" /> Remove
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        id={id("thumbnail")}
                                        data-invalid={errors.thumbnail ? "true" : undefined}
                                        aria-describedby={errors.thumbnail ? `${id("thumbnail")}-msg` : undefined}
                                        aria-label="Upload thumbnail image"
                                        disabled={uploading}
                                        onClick={() => fileInputRef.current?.click()}
                                        onDrop={handleDrop}
                                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                                        onDragLeave={() => setDragOver(false)}
                                        className={`w-full h-36 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B5451B] ${dragOver ? "border-[#B5451B] bg-orange-50" : errors.thumbnail ? "border-red-300 bg-red-50/40" : "border-gray-200 hover:border-[#B5451B] hover:bg-orange-50/40"}`}
                                    >
                                        {uploading ? (
                                            <>
                                                <Loader2 className="w-6 h-6 animate-spin" style={{ color: "#B5451B" }} />
                                                <p className="text-xs font-medium text-[#B5451B]">Uploading…</p>
                                            </>
                                        ) : (
                                            <>
                                                <ImageIcon className="w-6 h-6 text-gray-400" />
                                                <p className="text-xs font-medium text-gray-500">
                                                    {dragOver ? "Drop to upload" : "Click or drag & drop"}
                                                </p>
                                            </>
                                        )}
                                    </button>
                                )}
                                {errors.thumbnail && <p id={`${id("thumbnail")}-msg`} className="text-xs font-medium text-red-600 mt-1">{errors.thumbnail}</p>}
                                {uploadError && <p role="alert" className="text-xs font-medium text-red-600 mt-1">{uploadError}</p>}
                            </div>

                            <div className="space-y-4">
                                <Field id={id("tags")} label="Tags" hint="Comma separated, e.g. spice, oil, raw">
                                    <input className={control()} id={id("tags")} value={form.tags}
                                        onChange={(e) => setField("tags", e.target.value)} placeholder="spice, oil, raw" />
                                </Field>
                                <Field id={id("status")} label="Status">
                                    <select className={`${control()} cursor-pointer`} id={id("status")} value={form.status}
                                        onChange={(e) => setField("status", e.target.value)}>
                                        <option value="active">Active</option>
                                        <option value="draft">Draft</option>
                                        <option value="archived">Archived</option>
                                    </select>
                                </Field>
                                <div>
                                    <label htmlFor={id("freeDelivery")} className="flex items-start gap-3 rounded-xl border border-orange-100 bg-orange-50/50 px-4 py-3 cursor-pointer">
                                        <input id={id("freeDelivery")} type="checkbox" className="mt-1 h-4 w-4 accent-[#B5451B] cursor-pointer"
                                            checked={form.freeDelivery} onChange={(e) => setField("freeDelivery", e.target.checked)} />
                                        <span>
                                            <span className="block text-sm font-bold text-gray-900">Free delivery</span>
                                            <span className="block text-xs text-gray-500">No delivery charge when every item in the order has this on. If the cart also has a normal product, the usual charge applies.</span>
                                        </span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* ── Variants & pricing ── */}
                    <section>
                        <div className="flex items-end justify-between gap-3 pb-2 mb-4 border-b border-gray-100">
                            <h3 className="text-sm font-bold text-gray-900">Variants &amp; pricing *</h3>
                            <button type="button" onClick={addVariant}
                                className="text-xs font-semibold flex items-center gap-1 px-2.5 py-1.5 -mb-1 rounded-lg hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B5451B]"
                                style={{ color: "#B5451B" }}>
                                <Plus className="w-3.5 h-3.5" /> Add variant
                            </button>
                        </div>

                        <div className="space-y-4">
                            {form.variants.map((v, i) => {
                                const ve = {
                                    name: errors[`variant_${i}_name`],
                                    sku: errors[`variant_${i}_sku`],
                                    price: errors[`variant_${i}_price`],
                                    stock: errors[`variant_${i}_stock`],
                                };
                                const vid = (n: string) => `v${i}-${n}`;

                                return (
                                    <div key={i} className="border border-gray-200 bg-gray-50/50 rounded-xl p-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <p className="text-sm font-semibold text-gray-800">
                                                Variant {i + 1}
                                                {v.name.trim() && <span className="font-normal text-gray-500"> · {v.name}</span>}
                                            </p>
                                            {form.variants.length > 1 && (
                                                <button type="button" onClick={() => removeVariant(i)}
                                                    aria-label={`Remove variant ${i + 1}`}
                                                    className="w-8 h-8 -mr-1 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500">
                                                    <X className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <Field id={id(vid("name"))} label="Name *" error={ve.name}>
                                                <input className={control(!!ve.name)} {...a11y(vid("name"), ve.name)} value={v.name}
                                                    onChange={(e) => setVariant(i, "name", e.target.value)} placeholder="500ml" />
                                            </Field>
                                            <Field id={id(vid("sku"))} label="SKU *" error={ve.sku}>
                                                <input className={control(!!ve.sku)} {...a11y(vid("sku"), ve.sku)} value={v.sku}
                                                    onChange={(e) => setVariant(i, "sku", e.target.value)} placeholder="OIL-500ML" />
                                            </Field>
                                            <Field id={id(vid("price"))} label="Price (৳) *" error={ve.price}>
                                                <input type="number" min={0} inputMode="decimal" className={control(!!ve.price)} {...a11y(vid("price"), ve.price)}
                                                    value={v.price}
                                                    onChange={(e) => setVariant(i, "price", Number(e.target.value))} />
                                            </Field>
                                            <Field id={id(vid("discount"))} label="Discount Price (৳)">
                                                <input type="number" min={0} inputMode="decimal" className={control()} id={id(vid("discount"))}
                                                    value={v.discountPrice ?? ""}
                                                    onChange={(e) => setVariant(i, "discountPrice", e.target.value ? Number(e.target.value) : undefined)} />
                                            </Field>
                                            <Field id={id(vid("stock"))} label="Stock *" error={ve.stock}>
                                                <input type="number" min={0} inputMode="numeric" className={control(!!ve.stock)} {...a11y(vid("stock"), ve.stock)}
                                                    value={v.stock}
                                                    onChange={(e) => setVariant(i, "stock", Number(e.target.value))} />
                                            </Field>
                                            <Field id={id(vid("weight"))} label="Weight / Volume">
                                                {/* `.input-field` sets width:100% (unlayered CSS beats Tailwind width utilities),
                                                    so the widths live on the wrappers and the controls just fill them. */}
                                                <div className="flex gap-2 min-w-0">
                                                    <div className="flex-1 min-w-0">
                                                        <input type="number" min={0} inputMode="decimal" className={control()} id={id(vid("weight"))}
                                                            value={v.weight ?? ""}
                                                            onChange={(e) => setVariant(i, "weight", e.target.value ? Number(e.target.value) : undefined)} />
                                                    </div>
                                                    <div className="w-[72px] flex-shrink-0">
                                                        <select
                                                            className={`${control()} cursor-pointer !px-2`}
                                                            value={v.weightUnit ?? "gm"}
                                                            onChange={(e) => setVariant(i, "weightUnit", e.target.value as WeightUnit)}
                                                            aria-label="Unit"
                                                        >
                                                            {WEIGHT_UNITS.map((u) => (
                                                                <option key={u.value} value={u.value}>{u.label}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>
                                            </Field>
                                        </div>

                                        <label className="inline-flex items-center gap-2 mt-3 py-1 cursor-pointer">
                                            <input type="checkbox" checked={v.isAvailable !== false}
                                                onChange={(e) => setVariant(i, "isAvailable", e.target.checked)}
                                                className="w-4 h-4 accent-[#B5451B]" />
                                            <span className="text-sm text-gray-700">Available for purchase</span>
                                        </label>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                </div>

                {/* Footer */}
                <div className="flex items-center gap-3 px-5 sm:px-6 py-3.5 border-t bg-white rounded-b-2xl">
                    {errorCount > 0 && (
                        <p role="alert" className="hidden sm:block text-xs font-medium text-red-600 mr-auto">
                            Fix {errorCount} highlighted {errorCount === 1 ? "field" : "fields"} to save.
                        </p>
                    )}
                    <div className="flex items-center gap-3 w-full sm:w-auto sm:ml-auto">
                        <Button variant="outline" onClick={onClose} className="rounded-xl flex-1 sm:flex-none">Cancel</Button>
                        <Button disabled={saving || uploading} onClick={handleSave}
                            className="rounded-xl text-white flex-1 sm:flex-none sm:min-w-[130px]"
                            style={{ background: "linear-gradient(135deg, #B5451B, #D4860A)" }}>
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Product"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export function DeleteDialog({ name, onConfirm, onCancel, loading }: {
    name: string; onConfirm: () => void; onCancel: () => void; loading: boolean;
}) {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !loading) onCancel();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [onCancel, loading]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="delete-product-title"
                className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center"
            >
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                </div>
                <h3 id="delete-product-title" className="text-lg font-bold text-gray-900 mb-1">Delete Product?</h3>
                <p className="text-sm text-gray-500 mb-5">
                    Are you sure you want to delete <strong>{name}</strong>? This cannot be undone.
                </p>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={onCancel} className="flex-1 rounded-xl">Cancel</Button>
                    <Button onClick={onConfirm} disabled={loading}
                        className="flex-1 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
                    </Button>
                </div>
            </div>
        </div>
    );
}
