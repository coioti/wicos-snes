# Draft for SignPath Foundation

Use only after publishing a tested release. Replace all bracketed items with real, verifiable facts. Do not claim existing sponsorship or invent adoption metrics.

**Project** — WICOS SNES, Windows x64 desktop application, GPL-3.0-or-later.

**Repository and owner** — [public repository URL] · [owner profile] · [maintainer contact].

**Purpose** — A Brazilian Portuguese desktop frontend for importing user-supplied SNES cartridges, managing saves and playing locally or through optional WebRTC. No commercial games are distributed. Online metadata retrieval requires opt-in.

**Proposed signing scope** — Only our NSIS installer, built from our own packaging and application sources. Electron is preserved unmodified inside the installer. We compile bsnes from a pinned upstream revision. No standalone signing of upstream executables, libraries, native modules or the app launcher is requested. Please confirm this packaging scope and the separate CC BY-SA catalog data are eligible.

**Provenance** — [public Actions run] · [tag and commit] · [published release and installer] · [SHA256SUMS]. The workflow uses GitHub-hosted runners, locked npm dependencies, source archive digests and a single-file installer artifact. Production signing requires manual approval. Provide the actual team, MFA and rule settings after verification.

**Evidence** — [release history] · [download counts and dates] · [real users, issues and independent references] · [Windows installation and removal test results].

**Policies** — [Code signing policy URL] · [privacy URL] · [security URL] · [author, reviewer and approver account URLs].
