# Avoid provider automation in core MVP

Nuxt Fast's core MVP will not create or configure external provider resources through APIs or CLIs. The scaffolder will generate `.env.example`, typed env validation, and a choice-specific setup checklist for Vercel, Neon, Stripe, Resend, Better Auth, and optional modules, leaving provider automation for a later advanced mode.
