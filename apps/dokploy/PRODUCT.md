# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Inferred, not confirmed (the owner skipped this question): the owner, a non-technical founder who runs several of their own web projects on a VPS and is moving them off EasyPanel. Other trusted collaborators may join later; the repository is public and collaborative. Clients as end users are undecided.

## Product Purpose

QeterPanel is a self-hosted panel for deploying and running apps, databases and Docker Compose stacks on servers the owner controls, with unlimited projects and nothing locked behind a licence. Success: the owner moves every EasyPanel project into QeterPanel and manages them day to day without touching the command line.

## Positioning

QeterPanel belongs to its owner: their name, their template catalog (josesfeir/qeter-templates, 828 templates), no paywalled features, Spanish and English. It must feel like its own product, not a re-skin or an imitation of EasyPanel or Dokploy (owner's explicit requirement).

## Operating Context

Projects contain environments, which contain services (applications, compose stacks, databases). Day-to-day jobs: create a project, deploy a service from a template, Git repo or Docker image, set domains and environment variables, read logs, restart, back up databases. Used from a desktop browser, occasionally on a phone to check status.

## Capabilities and Constraints

- Fork of Dokploy (Apache-2.0); `/proprietary` features stay unused and unmodified.
- Stack: TanStack Start, React, shadcn/ui, Tailwind v4, next-themes (light, dark, system).
- Language follows the browser: Spanish when the browser is Spanish, otherwise English; ES/EN toggle in the user menu (owner confirmed).
- Internal identifiers keep the word "dokploy" (packages, networks, stored values); only visible text says QeterPanel.

## Brand Commitments

- Name: QeterPanel.
- Logo: `src/components/shared/logo.tsx` (green #35643b mark; cream variant for dark grounds), source SVG supplied by the owner.
- Two palettes supplied by the owner, binding, one per theme and never mixed: the light theme uses only #35643b, #39483e, #f3ebdd, #b5a078, #21472b, #f2f5f7, #ffffff, #192a46; the dark theme uses only #35643b, #39483e, #f3ebdd, #b5a078, #10251a, #08140e, #122219, #0d1b13. Every design direction must ship both themes.
- Must not look like EasyPanel or Dokploy.

## Evidence on Hand

No customers, testimonials or metrics exist; none may be invented.

## Product Principles

1. The owner never needs the terminal for routine work.
2. Unlimited and unlocked: no feature reads as gated.
3. Bilingual by default; every new string goes through `t()`.
4. Its own identity in every detail, never a skin on someone else's product.
