# Reversible demo harness

## Preflight

- Require every external command before mutation.
- Refuse a locked session, unsupported monitor transform, missing normal shell
  config, or ambiguous existing plugin path.
- Refuse stale demo backups from a prior interrupted run.
- Capture the current workspace, shell process identity, plugin installation,
  shell config, and cursor state needed for restoration.

## Isolation

- Create runtime state with `mktemp -d` under `XDG_RUNTIME_DIR` or `/tmp`.
- Put a committed fictional CLI shim first in a demo-only `PATH`.
- Point the shim at a committed fixture and runtime write directory through
  explicit environment variables.
- After the demo shell starts, inspect its environment or IPC identity to prove
  that the fixture process—not a user's real CLI—will be invoked.
- Use a previously unused empty workspace.

## Cleanup

Install `EXIT`, `INT`, `TERM`, and `HUP` traps before the first mutation. Restore
in dependency order: configuration and plugin path, workspace/cursor, then the
normal shell. Remove temporary data only after successful restoration.

If restoration fails, print the retained backup paths and leave them intact.
Never recursively delete a broad path or a target derived only from an unset
environment variable.

## Marketplace preview

Wait for a machine-readable ready state over IPC. Dismiss unrelated surfaces.
Capture the smallest useful region. For a GIF, start with a clear still frame,
show one action and its result, and check every frame for private data.

Commit the capture at the root for every new marketplace submission. Choose
`preview.gif`, `preview.png`, `preview.webp`, `preview.jpg`, `preview.jpeg` or
`preview.avif`. A GIF wins over a still. Inspect actual playback on card hover
(with reduced motion respected), detail and Discover. For a listed plugin,
a root GIF refreshes daily without a ticket.

Open the selected image and check the [limits](https://github.com/omacom/omarchy-plugin-marketplace/blob/ccda20c2e794349ae2ccb8af35b92ff673177475/SUBMISSION.md).
Allow at most 50 MB and 40 megapixels per frame. For animated GIFs also check
at most 300 frames and width × height × frames ≤ 120,000,000 pixels.
Preflight checks name, size and header only. Report any unverified limits.
