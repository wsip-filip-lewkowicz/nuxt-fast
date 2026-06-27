# Nuxt Fast

Nuxt Fast is a starter for building and launching small paid web products quickly. Its language focuses on product-building concerns for indie hackers, not on generic framework plumbing.

## Language

**Indie SaaS Starter**:
An opinionated project foundation for quickly launching a paid web product with common production concerns already chosen and integrated.
_Avoid_: boilerplate, template, demo app

**Indie Hacker**:
A solo or very small-team builder who values speed to market, low operational overhead, and clear defaults over maximal architectural flexibility.
_Avoid_: startup team, enterprise developer, generic user

**Workspace**:
The product account that owns application data, billing, and memberships. A workspace may represent one person, a project, or a small team.
_Avoid_: account, organization, tenant

**Personal Workspace**:
A workspace automatically created for a single user and not exposed as a team or organization in the product UI.
_Avoid_: personal account, default organization, solo tenant

**Team Workspace**:
A workspace whose members, invitations, and roles are exposed as part of the product UI.
_Avoid_: organization, team account, company

**Membership**:
The relationship between a user and a workspace, including the user's role inside that workspace.
_Avoid_: team member, permission record, user role

**Onboarding**:
The first-run path that turns a newly registered user into an active workspace owner.
_Avoid_: setup wizard, getting started flow

**Entitlement**:
A workspace's right to use a paid product capability, usually derived from its subscription state.
_Avoid_: permission, feature flag, access check

**Payment Model**:
The commercial model selected for a generated project, either recurring subscriptions or one-time purchases.
_Avoid_: pricing mode, billing type, payment option

**Scaffolder**:
The project creation tool that asks for product choices and writes a generated Nuxt Fast application.
_Avoid_: template repo, boilerplate repository, starter zip

**Team Mode**:
The scaffolding choice that decides whether the generated project exposes team membership, invitations, and role management in its UI.
_Avoid_: organization mode, multi-user mode, collaboration mode

**Generated Project**:
The application produced by the scaffolder for a specific product's choices.
_Avoid_: starter, template, output

**Project**:
The minimal example product resource included in a generated project to demonstrate workspace-owned data and paid feature access.
_Avoid_: todo, resource, sample item

**Workspace Settings**:
The self-service authenticated area where a workspace member can inspect workspace identity, role, and billing state.
_Avoid_: admin panel, control plane, organization admin

**Platform Admin**:
A separate operator area for product owner support tasks such as global user administration, impersonation, banning, and cross-workspace operations.
_Avoid_: workspace settings, member settings, product dashboard
