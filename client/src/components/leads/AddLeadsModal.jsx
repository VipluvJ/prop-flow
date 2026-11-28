import { useState } from "react";
import { X } from "lucide-react";
import { createLead } from "../../services/leads.api";

const initialFormData = {
  name: "",
  phone: "",
  email: "",
  projectId: "",
  propertyType: "",
  budget: "",
  source: "",
};

function AddLeadModal({ projects, onClose, onCreated }) {
  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const labelClass = "mb-1.5 block text-sm font-medium theme-text-secondary";

  const inputClass =
    "w-full rounded-lg border theme-border theme-input px-3 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 placeholder:text-zinc-400 dark:placeholder:text-zinc-600";

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const payload = {
        ...formData,
        budget: Number(formData.budget),
      };

      if (!payload.email.trim()) {
        delete payload.email;
      }

      await createLead(payload);
      await onCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create lead.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl surface border theme-border shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b theme-border px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold theme-text">Add New Lead</h2>

            <p className="mt-1 text-sm theme-text-muted">
              Enter the customer's enquiry details.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 theme-text-muted theme-hover transition disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* Error */}
          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
              {error}
            </div>
          )}

          {/* Name */}
          <div>
            <label htmlFor="name" className={labelClass}>
              Customer Name *
            </label>

            <input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              minLength={2}
              maxLength={120}
              placeholder="Enter customer name"
              className={inputClass}
            />
          </div>

          {/* Phone and Email */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="phone" className={labelClass}>
                Phone *
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                required
                minLength={7}
                maxLength={20}
                placeholder="Phone number"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                maxLength={255}
                placeholder="Email address"
                className={inputClass}
              />
            </div>
          </div>

          {/* Project */}
          <div>
            <label htmlFor="projectId" className={labelClass}>
              Project *
            </label>

            <select
              id="projectId"
              name="projectId"
              value={formData.projectId}
              onChange={handleChange}
              required
              disabled={projects.length === 0}
              className={`${inputClass} disabled:opacity-50`}
            >
              <option value="">Select a project</option>

              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>

            {projects.length === 0 && (
              <p className="mt-1.5 text-xs text-amber-500">
                No projects available. Create a project first.
              </p>
            )}
          </div>

          {/* Property Type and Budget */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="propertyType" className={labelClass}>
                Property Type *
              </label>

              <input
                id="propertyType"
                name="propertyType"
                value={formData.propertyType}
                onChange={handleChange}
                required
                minLength={2}
                maxLength={100}
                placeholder="e.g. 2 BHK"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="budget" className={labelClass}>
                Budget (₹) *
              </label>

              <input
                id="budget"
                name="budget"
                type="number"
                value={formData.budget}
                onChange={handleChange}
                required
                min="1"
                step="1"
                placeholder="7500000"
                className={inputClass}
              />
            </div>
          </div>

          {/* Source */}
          <div>
            <label htmlFor="source" className={labelClass}>
              Lead Source *
            </label>

            <select
              id="source"
              name="source"
              value={formData.source}
              onChange={handleChange}
              required
              className={inputClass}
            >
              <option value="">Select source</option>
              <option value="Website">Website</option>
              <option value="Social Media">Social Media</option>
              <option value="Referral">Referral</option>
              <option value="Advertisement">Advertisement</option>
              <option value="Walk-in">Walk-in</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t theme-border pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border theme-border px-4 py-2.5 text-sm font-medium theme-text-secondary theme-hover transition disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || projects.length === 0}
              className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating..." : "Create Lead"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddLeadModal;
