import { useMemo, useState } from "react";
import { Search, Plus, RefreshCw, MapPin, FolderKanban } from "lucide-react";

import PageHeader from "../components/layout/PageHeader";
import AddProjectModal from "../components/projects/AddProjectsModal";
import Card from "../components/ui/Card";

import { useProjects } from "../context/ProjectsContext";

function Projects() {
  const { projects, loading, error, refreshProjects } = useProjects();

  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);

  const filteredProjects = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    if (!searchTerm) return projects;

    return projects.filter((project) =>
      `${project.name} ${project.location || ""}`
        .toLowerCase()
        .includes(searchTerm),
    );
  }, [projects, search]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Projects"
        description="Manage your real estate projects."
        action={
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700"
          >
            <Plus size={17} />
            Add Project
          </button>
        }
      />

      {/* Summary */}
      <Card padding="p-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-violet-500/10 p-3 text-violet-500">
            <FolderKanban size={20} />
          </div>

          <div>
            <p className="text-xs theme-text-muted">Total Projects</p>

            <p className="mt-1 text-xl font-semibold theme-text">
              {projects.length}
            </p>
          </div>
        </div>
      </Card>

      {/* Search */}
      <Card
        padding="p-3"
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <div className="flex flex-1 items-center gap-2 rounded-lg surface-secondary px-3 py-2.5">
          <Search size={17} className="shrink-0 theme-text-muted" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by name or location..."
            className="w-full bg-transparent text-sm theme-text outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
          />
        </div>

        <button
          onClick={refreshProjects}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium theme-text-secondary theme-hover transition disabled:opacity-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </Card>

      {/* Projects */}
      <Card variant="flat" padding="p-0">
        {/* Header */}
        <div className="border-b theme-border px-5 py-4">
          <h2 className="font-semibold theme-text">All Projects</h2>

          <p className="mt-1 text-xs theme-text-muted">
            {filteredProjects.length} projects found
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="px-5 py-12 text-center text-sm theme-text-muted">
            Loading projects...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="px-5 py-12 text-center text-sm text-red-500">
            <p>{error}</p>

            <button
              onClick={refreshProjects}
              className="mt-3 rounded-lg px-3 py-2 text-xs font-medium theme-text-secondary theme-hover transition"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && projects.length === 0 && (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <div className="rounded-full surface-secondary p-4 theme-text-muted">
              <FolderKanban size={28} />
            </div>

            <h3 className="mt-4 font-medium theme-text">No projects yet</h3>

            <p className="mt-1 max-w-sm text-sm theme-text-muted">
              Create your first project to start managing customer leads.
            </p>

            <button
              onClick={() => setShowAddModal(true)}
              className="mt-5 flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700"
            >
              <Plus size={16} />
              Create Project
            </button>
          </div>
        )}

        {/* No search results */}
        {!loading &&
          !error &&
          projects.length > 0 &&
          filteredProjects.length === 0 && (
            <div className="px-5 py-12 text-center text-sm theme-text-muted">
              No projects match your search.
            </div>
          )}

        {/* Project cards */}
        {!loading && !error && filteredProjects.length > 0 && (
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <Card key={project.id} variant="interactive" padding="p-5">
                <div className="flex items-start justify-between">
                  <div className="rounded-lg bg-violet-500/10 p-2.5 text-violet-500">
                    <FolderKanban size={18} />
                  </div>
                </div>

                <h3 className="mt-4 font-semibold theme-text">
                  {project.name}
                </h3>

                <div className="mt-2 flex items-center gap-1.5 text-sm theme-text-muted">
                  <MapPin size={14} />

                  <span>{project.location || "Location not specified"}</span>
                </div>

                <div className="mt-4 border-t theme-border pt-3">
                  <p className="text-xs theme-text-muted">
                    Created{" "}
                    {project.createdAt
                      ? new Date(project.createdAt).toLocaleDateString()
                      : "—"}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>

      {/* Add Project Modal */}
      {showAddModal && (
        <AddProjectModal
          onClose={() => setShowAddModal(false)}
          onCreated={refreshProjects}
        />
      )}
    </div>
  );
}

export default Projects;
