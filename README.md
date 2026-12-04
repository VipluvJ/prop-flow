# PropFlow

PropFlow is a real-estate lead management application that helps teams organize property enquiries, manage agents, assign leads, and track follow-ups from one place.

## Application Features

### 1. Authentication and user accounts

PropFlow supports user registration and login with two roles: **Admin** and **Agent**.

- Users sign in to access protected application features.
- Access tokens are JWTs and are used to authenticate API requests.
- Refresh tokens are stored as hashes in the database and rotated when a session is refreshed.
- The refresh token is delivered through an HttpOnly cookie.
- Users can log out, which revokes the refresh session.

### 2. Organization-based access

Each user belongs to one organization. Multiple users can belong to the same organization.

- Data is scoped to the authenticated user's organization.
- An admin can access the organization's records.
- An agent can access only the leads assigned to them.
- Backend queries apply organization and role restrictions, preventing users from accessing another organization's data through the API.

This keeps each real-estate team's data separate while allowing its admins and agents to work together.

### 3. Lead management

Leads represent prospective buyers or other property enquiries.

Users can:
- Create new leads.
- View lead details.
- Update lead information.
- Search leads by name, phone number, or email.
- Filter leads by status and project.
- Browse results using pagination.
- Soft-delete leads.

Leads are associated with a project and an organization. When an agent creates a lead, the lead is automatically assigned to that agent. Leads created by an admin can be assigned later.

Lead updates use a version field to detect conflicting edits. If a record has changed since it was loaded, the API can reject the stale update instead of silently overwriting newer information.

### 4. Lead assignment

Admins are responsible for distributing leads among agents.

- Assign an unassigned lead to an agent.
- Reassign a lead to another agent.
- Unassign a lead when necessary.
- Record assignment changes in assignment history.

The history records the previous assignee, the new assignee, who made the change, and when it happened. This provides a record of how lead ownership has changed.

Agents cannot assign or reassign leads. They work with leads assigned to them.

### 5. Project management

Projects provide a way to group leads by the real-estate project they are interested in.

- Create and manage project records.
- Associate leads with projects.
- Filter the lead list by project.
- Validate that a selected project belongs to the same organization as the lead.

This helps teams organize enquiries across their different property projects.

### 6. Lead activities and history

Activities provide a timeline of interactions and updates associated with a lead.

- Add an activity to a lead.
- View the lead's activity history.
- See recent activity in the dashboard.

Activities are associated with the organization, lead, and user who created them. Agents see activity information for leads they are allowed to access.

### 7. Follow-ups

Follow-ups help agents keep track of the next action required for a lead.

- Create a follow-up for a lead.
- Assign the follow-up to an agent.
- Track whether it is due, overdue, or completed.
- View follow-up summaries on the dashboard.

Follow-ups are scoped to the organization. Agents see their own follow-ups, while admins can view organization-level follow-up information.

### 8. Dashboard

The dashboard provides a summary of lead and team activity.

It includes:
- Overall lead summary.
- Lead counts grouped by status.
- Follow-up summary, including due, overdue, and completed items.
- Recent lead activities.
- Agent performance information for admins, including assigned lead totals and booked leads.

Dashboard data is role-aware: admins receive organization-level information, while agents receive information limited to their permitted records.

## Roles and Permissions

| Feature | Admin | Agent |
|---|---|---|
| View leads | All leads in the organization | Assigned leads |
| Create leads | Yes | Yes |
| Update leads | Yes | Assigned leads |
| Delete leads | Yes | Permitted leads |
| Assign or reassign leads | Yes | No |
| Manage projects | Yes | According to available access |
| Create lead activities | Yes | For accessible leads |
| Create follow-ups | Yes | For accessible leads |
| View dashboard | Organization-wide | Agent-specific |
| View agent performance | Yes | No |

## How the Main Workflow Works

1. An admin registers and creates the organization's account.
2. Agents join the same organization and sign in with their own accounts.
3. The team creates projects to organize property enquiries.
4. Leads are added to the system and associated with projects.
5. Leads created by agents are assigned to those agents automatically. Admin-created leads can be assigned by an admin.
6. Agents work on their assigned leads, update lead details, add activities, and create follow-ups.
7. Admins monitor lead progress, manage assignments, and review dashboard metrics.
8. Assignment history and activity records provide visibility into changes and interactions.

## Technology

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express
- **Database:** PostgreSQL (Neon)
- **ORM:** Drizzle ORM
- **Authentication:** JWT access tokens and refresh-token cookies
- **Validation:** Zod
- **Testing:** Vitest and Supertest
- **Deployment:** Docker, Docker Compose, Nginx, Render
