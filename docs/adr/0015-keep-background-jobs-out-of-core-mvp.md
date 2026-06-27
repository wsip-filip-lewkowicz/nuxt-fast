# Keep background jobs out of core MVP

Nuxt Fast will not include background jobs or queues in the core MVP generated project. Queues are valuable for heavier workflows, retries, and asynchronous processing, but the initial starter can cover its core auth, billing, email, analytics, and error-tracking flows without binding generated apps to a queue provider such as Vercel Queues.
