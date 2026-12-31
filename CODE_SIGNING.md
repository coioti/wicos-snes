# Code signing policy

**Status — no sponsorship or certificate has been granted.** WICOS SNES is preparing an application. Current unsigned installers have no verified WICOS publisher. This policy does not claim endorsement.

Proposed attribution, conditional on approval only — “Free code signing provided by [SignPath.io](https://about.signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).”

## People and process

- Authors and committers are the repository owner and maintainers with write access.
- Reviewers are maintainers with write access. All external contributions require review. Changes to workflows, installer, dependencies and native code require explicit inspection.
- Release approvers are repository administrators explicitly assigned to the SignPath Approvers role. The initial proposed maintainer is Coioti. Until the role is assigned there is no authorized signing approver.
- All maintainers must enable MFA on GitHub and SignPath. Protect main, version tags and the signpath environment. No signing for fork builds, pull requests or unreviewed uploads.

Only the WICOS NSIS installer built from a protected version tag on GitHub-hosted infrastructure is proposed for signing. The packaged Electron runtime, bsnes DLL and other dependencies are not separate signing targets. The native launcher is also outside this first request. We require manual review and approval of every signing request. Compare the commit, run, build logs, product identity, version and expected file path. Reject discrepancies. Release publication remains manual.

See the [privacy policy](PRIVACY.md), [security policy](SECURITY.md) and [component notices](THIRD_PARTY.md).
