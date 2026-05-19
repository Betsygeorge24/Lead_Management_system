import { useState } from "react";
import { createLead } from "../api/leadsApi";
import LeadForm from "../components/LeadForm";
import { LeadFormData } from "../types/lead";

export default function AddLeadPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const handleSubmit = async (data: LeadFormData) => {
    try {
      setIsSubmitting(true);
      setError("");
      await createLead(data);
      setToastMessage("Lead added successfully.");
      setTimeout(() => setToastMessage(""), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create lead");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Add New Lead</h1>

      {toastMessage ? (
        <div className="rounded bg-green-100 p-3 text-green-700">{toastMessage}</div>
      ) : null}

      {error ? <div className="rounded bg-red-100 p-3 text-red-700">{error}</div> : null}

      <LeadForm onSubmit={handleSubmit} isSubmitting={isSubmitting} submitLabel="Create Lead" />
    </div>
  );
}
