# Use Resend and Maizzle for email

Nuxt Fast will use Resend as the core transactional email provider and Maizzle as the default build-time system for email templates. Generated projects should send precompiled or generated HTML through Resend rather than rendering Maizzle templates inside every request handler, keeping email delivery simple while still giving builders maintainable HTML email templates.
