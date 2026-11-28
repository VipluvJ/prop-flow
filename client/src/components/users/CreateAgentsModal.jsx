import { useState } from "react";
import { createAgent } from "../../services/users.api";
import { X, UserPlus, Loader2 } from "lucide-react";

export default function CreateAgentModal({ onClose, onCreated }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const newAgent = await createAgent({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      onCreated?.(newAgent);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create agent.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="surface theme-border w-full max-w-md rounded-2xl border shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b theme-border px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold theme-text">Create Agent</h2>

            <p className="mt-1 text-sm theme-text-muted">
              Add a new team member to your organization.
            </p>
          </div>

          <button
            onClick={onClose}
            className="theme-text-muted theme-hover rounded-lg p-2 transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* Name */}
          <div>
            <label className="mb-1.5 block text-sm font-medium theme-text">
              Full Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter agent name"
              required
              minLength={2}
              maxLength={120}
              className="theme-input w-full rounded-xl border theme-border px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Email */}
          <div>
            <label className="mb-1.5 block text-sm font-medium theme-text">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="agent@example.com"
              required
              maxLength={255}
              className="theme-input w-full rounded-xl border theme-border px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Password */}
          <div>
            <label className="mb-1.5 block text-sm font-medium theme-text">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              required
              minLength={8}
              maxLength={128}
              className="theme-input w-full rounded-xl border theme-border px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />

            <p className="mt-1 text-xs theme-text-muted">
              Minimum 8 characters.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-500">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="theme-hover rounded-xl border theme-border px-4 py-2.5 text-sm font-medium theme-text transition disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <UserPlus size={16} />
                  Create Agent
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
