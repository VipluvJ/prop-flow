import { useEffect, useState } from "react";
import {
  getLeadById,
  getLeadActivities,
  createLeadActivity,
  assignLead,
} from "../../services/leads.api";
import { createFollowUp } from "../../services/follow-ups.api";
import { getAgents } from "../../services/users.api";
import EditLeadModal from "./EditLeadsModal";

import {
  X,
  User,
  Phone,
  Mail,
  Building2,
  Wallet,
  Calendar,
  Tag,
  Loader2,
  AlertCircle,
  Clock,
  Send,
  Plus,
} from "lucide-react";

const statusStyles = {
  new: "bg-blue-500/10 text-blue-400",
  contacted: "bg-purple-500/10 text-purple-400",
  qualified: "bg-green-500/10 text-green-400",
  site_visit: "bg-orange-500/10 text-orange-400",
  negotiation: "bg-yellow-500/10 text-yellow-400",
  booked: "bg-emerald-500/10 text-emerald-400",
  lost: "bg-red-500/10 text-red-400",
  unqualified: "bg-zinc-500/10 text-zinc-400",
};

const formatStatus = (status) => {
  return status
    ?.split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatBudget = (budget) => {
  if (!budget) return "Not specified";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(budget));
};

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatActivityDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatActivityType = (type) => {
  return type
    ?.split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const inputClass =
  "w-full rounded-lg border theme-border theme-input px-3 py-2 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20";

const sectionHeadingClass =
  "mb-4 text-sm font-semibold uppercase tracking-wide theme-text-muted";

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 rounded-lg surface-secondary p-2 theme-text-muted">
        <Icon size={18} />
      </div>

      <div>
        <p className="text-sm theme-text-muted">{label}</p>
        <p className="mt-1 font-medium theme-text">
          {value || "Not specified"}
        </p>
      </div>
    </div>
  );
}

export default function LeadDetailsDrawer({
  leadId,
  onClose,
  projectMap = new Map(),
  projects = [],
  onLeadUpdated,
}) {
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  // Activity timeline state
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [activitiesError, setActivitiesError] = useState("");
  const [note, setNote] = useState("");
  const [submittingNote, setSubmittingNote] = useState(false);
  const [noteError, setNoteError] = useState("");

  // Follow-up form state
  const [followUpNote, setFollowUpNote] = useState("");
  const [followUpDueAt, setFollowUpDueAt] = useState("");
  const [submittingFollowUp, setSubmittingFollowUp] = useState(false);
  const [followUpError, setFollowUpError] = useState("");
  const [followUpSuccess, setFollowUpSuccess] = useState("");
  const [agents, setAgents] = useState([]);
  const [agentsLoading, setAgentsLoading] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [assignSelectedAgentId, setAssignSelectedAgentId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");
  const [assignmentSuccess, setAssignmentSuccess] = useState("");
  const [unassigning, setUnassigning] = useState(false);

  useEffect(() => {
    if (!leadId) return;

    let cancelled = false;

    async function fetchLead() {
      try {
        setLoading(true);
        setError("");

        const result = await getLeadById(leadId);

        if (!cancelled) {
          setLead(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Failed to load lead details.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchLead();

    return () => {
      cancelled = true;
    };
  }, [leadId]);

  // Fetch agents for both assignment and follow-up selection.
  useEffect(() => {
    if (!lead) return;

    let cancelled = false;

    async function fetchAgents() {
      try {
        setAgentsLoading(true);

        const result = await getAgents();

        if (!cancelled) {
          setAgents(result);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err.response?.data?.message || "Failed to load agents.";
          setFollowUpError(message);
          setAssignmentError(message);
        }
      } finally {
        if (!cancelled) {
          setAgentsLoading(false);
        }
      }
    }

    fetchAgents();

    return () => {
      cancelled = true;
    };
  }, [lead]);

  // Fetch activities
  useEffect(() => {
    if (!leadId) return;

    let cancelled = false;

    async function fetchActivities() {
      try {
        setActivitiesLoading(true);
        setActivitiesError("");

        const result = await getLeadActivities(leadId);

        if (!cancelled) {
          setActivities(result);
        }
      } catch (err) {
        if (!cancelled) {
          setActivitiesError(
            err.response?.data?.message || "Failed to load activity timeline.",
          );
        }
      } finally {
        if (!cancelled) {
          setActivitiesLoading(false);
        }
      }
    }

    fetchActivities();

    return () => {
      cancelled = true;
    };
  }, [leadId]);

  const handleAddNote = async () => {
    const trimmedNote = note.trim();

    if (!trimmedNote) return;

    try {
      setSubmittingNote(true);
      setNoteError("");

      await createLeadActivity(leadId, {
        type: "note",
        description: trimmedNote,
      });

      setNote("");

      const updatedActivities = await getLeadActivities(leadId);
      setActivities(updatedActivities);
    } catch (err) {
      setNoteError(err.response?.data?.message || "Failed to add note.");
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleAssignLead = async () => {
    if (!assignSelectedAgentId) {
      setAssignmentError("Please select an agent.");
      return;
    }

    try {
      setAssigning(true);
      setAssignmentError("");
      setAssignmentSuccess("");

      const updatedLead = await assignLead(leadId, assignSelectedAgentId);

      setLead(updatedLead);
      setAssignSelectedAgentId("");
      setAssignmentSuccess("Lead assigned successfully.");

      onLeadUpdated?.(updatedLead);
    } catch (err) {
      setAssignmentError(
        err.response?.data?.message || "Failed to assign lead.",
      );
    } finally {
      setAssigning(false);
    }
  };

  const handleUnassignLead = async () => {
    if (!lead?.assignedTo) return;

    const confirmed = window.confirm(
      "Are you sure you want to unassign this lead?",
    );

    if (!confirmed) return;

    try {
      setUnassigning(true);
      setAssignmentError("");
      setAssignmentSuccess("");

      const updatedLead = await assignLead(leadId, null);

      setLead(updatedLead);
      setAssignSelectedAgentId("");

      setAssignmentSuccess("Lead unassigned successfully.");

      onLeadUpdated?.(updatedLead);
    } catch (err) {
      setAssignmentError(
        err.response?.data?.message || "Failed to unassign lead.",
      );
    } finally {
      setUnassigning(false);
    }
  };
  const handleAddFollowUp = async () => {
    const trimmedNote = followUpNote.trim();

    if (
      !trimmedNote ||
      !followUpDueAt ||
      (!lead?.assignedTo && !selectedAgentId)
    ) {
      return;
    }

    try {
      setSubmittingFollowUp(true);
      setFollowUpError("");
      setFollowUpSuccess("");

      await createFollowUp(leadId, {
        note: trimmedNote,
        dueAt: new Date(followUpDueAt).toISOString(),
        ...(!lead.assignedTo && { assignedTo: selectedAgentId }),
      });

      setFollowUpNote("");
      setFollowUpDueAt("");
      setFollowUpSuccess("Follow-up created successfully.");
    } catch (err) {
      setFollowUpError(
        err.response?.data?.message || "Failed to create follow-up.",
      );
    } finally {
      setSubmittingFollowUp(false);
    }
  };

  if (!leadId) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <button
          type="button"
          onClick={onClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          aria-label="Close lead details"
        />

        {/* Drawer */}
        <div className="relative flex h-full w-full max-w-xl flex-col surface border-l theme-border shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b theme-border px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold theme-text">Lead Details</h2>

              <p className="mt-1 text-sm theme-text-muted">
                View lead information
              </p>
            </div>

            <button
              onClick={onClose}
              className="rounded-lg p-2 theme-text-muted theme-hover transition"
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {loading ? (
              <div className="flex h-64 items-center justify-center">
                <div className="text-center">
                  <Loader2
                    size={32}
                    className="mx-auto animate-spin theme-text-muted"
                  />

                  <p className="mt-3 text-sm theme-text-muted">
                    Loading lead details...
                  </p>
                </div>
              </div>
            ) : error ? (
              <div className="flex h-64 items-center justify-center">
                <div className="text-center">
                  <AlertCircle size={32} className="mx-auto text-red-500" />

                  <p className="mt-3 text-sm text-red-500">{error}</p>

                  <button
                    onClick={onClose}
                    className="mt-4 rounded-lg border theme-border px-4 py-2 text-sm theme-text-secondary theme-hover transition"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : lead ? (
              <div className="space-y-8">
                {/* Lead profile */}
                <div>
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full surface-secondary">
                      <User size={26} className="theme-text-muted" />
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold theme-text">
                        {lead.name}
                      </h3>

                      <p className="mt-1 text-sm theme-text-muted">
                        Lead since {formatDate(lead.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${
                        statusStyles[lead.status] ||
                        "bg-zinc-500/10 text-zinc-400"
                      }`}
                    >
                      {formatStatus(lead.status)}
                    </span>
                  </div>
                </div>

                {/* Contact information */}
                <section>
                  <h4 className={sectionHeadingClass}>Contact Information</h4>

                  <div className="space-y-5">
                    <DetailItem icon={Phone} label="Phone" value={lead.phone} />

                    <DetailItem icon={Mail} label="Email" value={lead.email} />
                  </div>
                </section>

                {/* Property information */}
                <section>
                  <h4 className={sectionHeadingClass}>Property Requirements</h4>

                  <div className="space-y-5">
                    <DetailItem
                      icon={Building2}
                      label="Project"
                      value={
                        projectMap.get?.(lead.projectId) ||
                        projectMap[lead.projectId] ||
                        lead.projectId ||
                        "Not specified"
                      }
                    />

                    <DetailItem
                      icon={Building2}
                      label="Property Type"
                      value={lead.propertyType}
                    />

                    <DetailItem
                      icon={Wallet}
                      label="Budget"
                      value={formatBudget(lead.budget)}
                    />
                  </div>
                </section>

                {/* Lead information */}
                <section>
                  <h4 className={sectionHeadingClass}>Lead Information</h4>

                  <div className="space-y-5">
                    <DetailItem icon={Tag} label="Source" value={lead.source} />

                    <DetailItem
                      icon={Calendar}
                      label="Created"
                      value={formatDate(lead.createdAt)}
                    />

                    <DetailItem
                      icon={Calendar}
                      label="Last Updated"
                      value={formatDate(lead.updatedAt)}
                    />
                  </div>
                </section>

                {/* Assignment */}
                <section>
                  <h4 className={sectionHeadingClass}>Assignment</h4>

                  <div className="space-y-4">
                    <DetailItem
                      icon={User}
                      label="Assigned To"
                      value={
                        agents.find((agent) => agent.id === lead.assignedTo)
                          ?.name ||
                        (lead.assignedTo ? "Assigned agent" : "Unassigned")
                      }
                    />
                    {lead.assignedTo && (
                      <button
                        type="button"
                        onClick={handleUnassignLead}
                        disabled={assigning || unassigning}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm font-medium text-red-500 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {unassigning && (
                          <Loader2 size={16} className="animate-spin" />
                        )}

                        {unassigning ? "Unassigning..." : "Unassign Lead"}
                      </button>
                    )}

                    {agentsLoading ? (
                      <p className="text-sm theme-text-muted">
                        Loading agents...
                      </p>
                    ) : (
                      <>
                        <select
                          value={assignSelectedAgentId}
                          onChange={(e) => {
                            setAssignSelectedAgentId(e.target.value);
                            setAssignmentError("");
                            setAssignmentSuccess("");
                          }}
                          className={inputClass}
                        >
                          <option value="">Select an agent</option>
                          {agents.map((agent) => (
                            <option
                              key={agent.id}
                              value={agent.id}
                              disabled={agent.id === lead.assignedTo}
                            >
                              {agent.name}
                              {agent.id === lead.assignedTo
                                ? " (Currently assigned)"
                                : ""}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={handleAssignLead}
                          disabled={!assignSelectedAgentId || assigning}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {assigning && (
                            <Loader2 size={16} className="animate-spin" />
                          )}
                          {assigning
                            ? "Assigning..."
                            : lead.assignedTo
                              ? "Reassign Lead"
                              : "Assign Lead"}
                        </button>
                      </>
                    )}

                    {assignmentError && (
                      <p className="text-sm text-red-500">{assignmentError}</p>
                    )}
                    {assignmentSuccess && (
                      <p className="text-sm text-emerald-500">
                        {assignmentSuccess}
                      </p>
                    )}
                  </div>
                </section>

                {/* Add Follow-up */}
                <section>
                  <h4 className={sectionHeadingClass}>Add Follow-up</h4>

                  <div className="space-y-3 rounded-xl border theme-border surface-secondary p-4">
                    {!lead.assignedTo && (
                      <div>
                        <label className="mb-1 block text-sm font-medium theme-text-secondary">
                          Assign to agent
                        </label>

                        <select
                          value={selectedAgentId}
                          onChange={(e) => setSelectedAgentId(e.target.value)}
                          disabled={agentsLoading}
                          className={`${inputClass} disabled:opacity-50`}
                        >
                          <option value="">
                            {agentsLoading
                              ? "Loading agents..."
                              : "Select an agent"}
                          </option>

                          {agents.map((agent) => (
                            <option key={agent.id} value={agent.id}>
                              {agent.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <textarea
                      value={followUpNote}
                      onChange={(e) => setFollowUpNote(e.target.value)}
                      placeholder="What needs to be followed up?"
                      maxLength={2000}
                      rows={3}
                      className={`${inputClass} resize-none`}
                    />

                    <div>
                      <label className="mb-1 block text-sm font-medium theme-text-secondary">
                        Due date and time
                      </label>

                      <input
                        type="datetime-local"
                        value={followUpDueAt}
                        onChange={(e) => setFollowUpDueAt(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs theme-text-muted">
                        {followUpNote.length}/2000 characters
                      </p>

                      <button
                        type="button"
                        onClick={handleAddFollowUp}
                        disabled={
                          !followUpNote.trim() ||
                          !followUpDueAt ||
                          (!lead.assignedTo && !selectedAgentId) ||
                          submittingFollowUp
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {submittingFollowUp ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Plus size={16} />
                        )}

                        {submittingFollowUp ? "Creating..." : "Add Follow-up"}
                      </button>
                    </div>

                    {followUpError && (
                      <p className="text-sm text-red-500">{followUpError}</p>
                    )}

                    {followUpSuccess && (
                      <p className="text-sm text-emerald-500">
                        {followUpSuccess}
                      </p>
                    )}
                  </div>
                </section>

                {/* Activity Timeline */}
                <section>
                  <h4 className={sectionHeadingClass}>Activity Timeline</h4>

                  {/* Add note */}
                  <div className="mb-6">
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Add a note about this lead..."
                      maxLength={2000}
                      rows={3}
                      className={`${inputClass} resize-none`}
                    />

                    <div className="mt-2 flex items-center justify-between">
                      <p className="text-xs theme-text-muted">
                        {note.length}/2000 characters
                      </p>

                      <button
                        type="button"
                        onClick={handleAddNote}
                        disabled={!note.trim() || submittingNote}
                        className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {submittingNote ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Send size={16} />
                        )}

                        {submittingNote ? "Adding..." : "Add Note"}
                      </button>
                    </div>

                    {noteError && (
                      <p className="mt-2 text-sm text-red-500">{noteError}</p>
                    )}
                  </div>

                  {/* Timeline */}
                  {activitiesLoading ? (
                    <div className="flex items-center justify-center py-6">
                      <Loader2
                        size={20}
                        className="animate-spin theme-text-muted"
                      />

                      <span className="ml-2 text-sm theme-text-muted">
                        Loading activities...
                      </span>
                    </div>
                  ) : activitiesError ? (
                    <p className="text-sm text-red-500">{activitiesError}</p>
                  ) : activities.length === 0 ? (
                    <p className="rounded-lg surface-secondary py-5 text-center text-sm theme-text-muted">
                      No activities yet.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {activities.map((activity, index) => (
                        <div key={activity.id} className="relative flex gap-3">
                          {/* Timeline line */}
                          {index !== activities.length - 1 && (
                            <div className="absolute left-[9px] top-5 h-full w-px bg-zinc-300 dark:bg-zinc-700" />
                          )}

                          {/* Timeline dot */}
                          <div className="relative mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-violet-500">
                            <Clock size={12} />
                          </div>

                          {/* Activity content */}
                          <div className="min-w-0 flex-1 pb-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-medium theme-text">
                                {formatActivityType(activity.type)}
                              </span>

                              <span className="text-xs theme-text-muted">
                                {formatActivityDate(activity.createdAt)}
                              </span>
                            </div>

                            <p className="mt-1 text-xs theme-text-muted">
                              Added by {activity.userName || "Unknown user"}
                            </p>

                            <p className="mt-1 whitespace-pre-wrap text-sm theme-text-secondary">
                              {activity.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            ) : null}
          </div>

          {/* Footer */}
          {!loading && !error && lead && (
            <div className="flex gap-3 border-t theme-border p-4">
              <button
                onClick={() => setIsEditing(true)}
                className="flex-1 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700"
              >
                Edit Lead
              </button>

              <button
                onClick={onClose}
                className="rounded-lg border theme-border px-4 py-2.5 text-sm font-medium theme-text-secondary theme-hover transition"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Edit modal */}
      {isEditing && lead && (
        <EditLeadModal
          lead={lead}
          projects={projects}
          onClose={() => setIsEditing(false)}
          onUpdated={(updatedLead) => {
            setLead(updatedLead);
            setIsEditing(false);
            onLeadUpdated?.(updatedLead);
          }}
        />
      )}
    </>
  );
}
