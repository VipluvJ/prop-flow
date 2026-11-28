import { useEffect, useState } from "react";
import { X, Loader2, AlertCircle } from "lucide-react";

import { updateLead } from "../../services/leads.api";

const statuses = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "site_visit", label: "Site Visit" },
  { value: "negotiation", label: "Negotiation" },
  { value: "booked", label: "Booked" },
  { value: "lost", label: "Lost" },
  { value: "unqualified", label: "Unqualified" },
];

export default function EditLeadModal({
  lead,
  projects = [],
  onClose,
  onUpdated,
}) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    projectId: "",
    propertyType: "",
    budget: "",
    source: "",
    status: "new",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!lead) return;

    setForm({
      name: lead.name ?? "",
      phone: lead.phone ?? "",
      email: lead.email ?? "",
      projectId: lead.projectId ?? "",
      propertyType: lead.propertyType ?? "",
      budget: lead.budget ?? "",
      source: lead.source ?? "",
      status: lead.status ?? "new",
    });
  }, [lead]);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");

    const payload = {
      version: lead.version,
      name: form.name.trim(),
      phone: form.phone.trim(),
      projectId: form.projectId,
      status: form.status,
    };

    // Optional fields: don't send empty strings.
    if (form.email.trim()) {
      payload.email = form.email.trim();
    }

    if (form.propertyType.trim()) {
      payload.propertyType = form.propertyType.trim();
    }

    if (form.source.trim()) {
      payload.source = form.source.trim();
    }

    if (form.budget !== "") {
      payload.budget = Number(form.budget);
    }

    try {
      setLoading(true);

      const updatedLead = await updateLead(lead.id, payload);

      onUpdated?.(updatedLead);
      onClose();
    } catch (err) {
      if (err.response?.status === 409) {
        setError(
          "This lead was modified by someone else. Close this form and reopen the lead to get the latest information.",
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Failed to update lead. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  if (!lead) return null;

  const inputClass =
    "w-full rounded-lg border theme-border theme-input px-3 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 placeholder:text-zinc-400 dark:placeholder:text-zinc-600";

  const labelClass = "mb-1.5 block text-sm font-medium theme-text-secondary";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl surface border theme-border shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b theme-border px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold theme-text">Edit Lead</h2>

            <p className="mt-1 text-sm theme-text-muted">
              Update customer information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 theme-text-muted theme-hover transition disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="modal-scroll flex-1 space-y-4 overflow-y-auto p-6">
            {/* Error */}
            {error && (
              <div className="flex gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500">
                <AlertCircle size={18} className="shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* Name */}
            <div>
              <label className={labelClass}>Full Name *</label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                minLength={2}
                maxLength={120}
                className={inputClass}
              />
            </div>

            {/* Phone */}
            <div>
              <label className={labelClass}>Phone *</label>

              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
                minLength={7}
                maxLength={20}
                className={inputClass}
              />
            </div>

            {/* Email */}
            <div>
              <label className={labelClass}>Email</label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            {/* Project */}
            <div>
              <label className={labelClass}>Project *</label>

              <select
                name="projectId"
                value={form.projectId}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="">Select a project</option>

                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Property Type */}
            <div>
              <label className={labelClass}>Property Type</label>

              <input
                name="propertyType"
                value={form.propertyType}
                onChange={handleChange}
                maxLength={100}
                placeholder="e.g. 2BHK, Villa"
                className={inputClass}
              />
            </div>

            {/* Budget */}
            <div>
              <label className={labelClass}>Budget (₹)</label>

              <input
                type="number"
                name="budget"
                value={form.budget}
                onChange={handleChange}
                min="1"
                step="any"
                placeholder="Enter budget"
                className={inputClass}
              />
            </div>

            {/* Source */}
            <div>
              <label className={labelClass}>Lead Source</label>

              <input
                name="source"
                value={form.source}
                onChange={handleChange}
                maxLength={100}
                placeholder="e.g. Website, Referral"
                className={inputClass}
              />
            </div>

            {/* Status */}
            <div>
              <label className={labelClass}>Status</label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className={inputClass}
              >
                {statuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Footer */}
          <div className="flex gap-3 border-t theme-border p-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 rounded-lg border theme-border px-4 py-2.5 text-sm font-medium theme-text-secondary theme-hover transition disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
