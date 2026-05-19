import { FormEvent, ReactNode, useEffect, useState } from "react";
import { LeadFormData, LeadSource, PropertyType } from "../types/lead";

interface LeadFormProps {
  initialData?: LeadFormData;
  onSubmit: (data: LeadFormData) => Promise<void>;
  isSubmitting?: boolean;
  submitLabel?: string;
  onCancel?: () => void;
}

type FormErrors = Partial<Record<keyof LeadFormData, string>>;

const propertyTypes: PropertyType[] = ["Residential", "Commercial", "Industrial"];
const leadSources: LeadSource[] = ["Website", "Referral", "Walk-in", "Social Media"];

const emptyForm: LeadFormData = {
  full_name: "",
  phone: "",
  email: "",
  location: "",
  property_type: "Residential",
  system_size: 1,
  source: "Website",
};

export default function LeadForm({
  initialData,
  onSubmit,
  isSubmitting = false,
  submitLabel = "Save Lead",
  onCancel,
}: LeadFormProps) {
  const [formData, setFormData] = useState<LeadFormData>(initialData ?? emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    setFormData(initialData ?? emptyForm);
    setErrors({});
  }, [initialData]);

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!formData.full_name.trim()) nextErrors.full_name = "Full Name is required";
    if (!/^\d{10}$/.test(formData.phone)) nextErrors.phone = "Phone must be exactly 10 digits";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) nextErrors.email = "Email format is invalid";
    if (!formData.location.trim()) nextErrors.location = "Location is required";
    if (formData.system_size < 1 || formData.system_size > 100) {
      nextErrors.system_size = "System Size must be between 1 and 100 kW";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    await onSubmit(formData);
    if (!initialData) {
      setFormData(emptyForm);
    }
  };

  const setField = <K extends keyof LeadFormData>(field: K, value: LeadFormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg bg-white p-4 shadow-sm">
      <Field label="Full Name" error={errors.full_name}>
        <input
          value={formData.full_name}
          onChange={(e) => setField("full_name", e.target.value)}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </Field>

      <Field label="Phone" error={errors.phone}>
        <input
          value={formData.phone}
          onChange={(e) => setField("phone", e.target.value)}
          className="w-full rounded border border-gray-300 px-3 py-2"
          maxLength={10}
        />
      </Field>

      <Field label="Email" error={errors.email}>
        <input
          type="email"
          value={formData.email}
          onChange={(e) => setField("email", e.target.value)}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </Field>

      <Field label="Location" error={errors.location}>
        <input
          value={formData.location}
          onChange={(e) => setField("location", e.target.value)}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </Field>

      <Field label="Property Type">
        <select
          value={formData.property_type}
          onChange={(e) => setField("property_type", e.target.value as PropertyType)}
          className="w-full rounded border border-gray-300 px-3 py-2"
        >
          {propertyTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </Field>

      <Field label="System Size (kW)" error={errors.system_size}>
        <input
          type="number"
          min={1}
          max={100}
          value={formData.system_size}
          onChange={(e) => setField("system_size", Number(e.target.value))}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </Field>

      <Field label="Source">
        <select
          value={formData.source}
          onChange={(e) => setField("source", e.target.value as LeadSource)}
          className="w-full rounded border border-gray-300 px-3 py-2"
        >
          {leadSources.map((source) => (
            <option key={source} value={source}>
              {source}
            </option>
          ))}
        </select>
      </Field>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-brand-500 px-4 py-2 text-white disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-gray-300 px-4 py-2"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {error ? <p className="mt-1 text-sm text-red-600">{error}</p> : null}
    </label>
  );
}
