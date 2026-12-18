# Project memory (.openhands/memory/MEMORY.md)

## DynaCopy (CURRENT project, 2026-12-16) — Milestone 1 complete
- NOTE: every "SUDA"/PTX/Vulkan section below is from an unrelated project that
  previously reused this workspace. Ignore it when working on DynaCopy.
- DynaCopy = GPLv3 C++17 cross-platform file-tree copier, no std::filesystem in
  PAL/hot paths. Repo at /workspace/project.
- Build: `sudo apt-get update && sudo apt-get install -y cmake ninja-build`
  (not preinstalled), then
  `cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=Release -DDYNACOPY_WERROR=ON`
  `cmake --build build -j && ctest --test-dir build --output-on-failure`.
- Layout: include/dynacopy/{types,platform,buffer_pool,thread_pool,coordinator,dynacopy}.h;
  src/core/{buffer_pool,thread_pool,coordinator}.cpp; src/platform/{posix,win32}/*_fs.cpp;
  src/cli/main.cpp; tests/{test_support.h,test_*.cpp,cli_smoke.cmake}.
- Branch `feat/milestone-1-foundation` (commit f7c895e). 5 ctest tests pass:
  buffer_pool, thread_pool, pal, integration (10MB+ tree, bytes/structure/mtime),
  cli_smoke. ASan/UBSan (no leaks) and TSan clean.
- ENV QUIRK: TSan aborts with "unexpected memory mapping" in this container.
  Run sanitized binaries with `setarch $(uname -m) -R ./test_binary` (ASLR off).
- POSIX preallocate: posix_fallocate + EINTR retry, ftruncate fallback, and an
  `#if defined(__APPLE__)` ftruncate path (macOS has no posix_fallocate).
- Win32 preallocate: SetFilePointerEx -> SetEndOfFile -> SetFileValidData
  (failure ignored; needs SeManageVolume) -> pointer back to 0.
- M1 behaviour: symlinks enumerated (FileType::Symlink) but skipped+counted;
  dest == source or inside source is rejected; dir mtimes restored deepest-first.
- Next milestones: direct/unbuffered I/O (reuse 4096-aligned pool), resume
  journal, permissions/ACLs/mirror mode, per-file parallel ranges.

## Milestone 7 — SuperCopier UX (2026-12-18, v0.7.0)
- New modules: `include/dynacopy/{config,collision,throttle}.h` +
  `src/core/{config,collision,throttle}.cpp`; GUI agent in
  `src/gui/integration_agent.{h,cpp}`.
- `Config`/`dynacopy.ini`: zero-dependency INI, `DYNACOPY_CONFIG` overrides the
  path, profiles legacy_hdd(2 threads)/balanced_ssd(6)/nvme_beast(16)/custom.
  `parse_config` applies the profile BEFORE explicit `threads` so key order
  never matters.
- `CopyOptions` M7 fields: `collision`, `collision_callback`,
  `collision_resolver`, `speed_limit_kbps`, `throttle`, `skip_space_check`,
  `disk_space_confirmation`, `available_bytes_override`, `source_gate`,
  `source_started`. Preflight (`space_check_allows`) runs in `copy_tree` and
  `copy_paths` only when `!control_->batch_active` (batch = one preflight).
- Throttler: token bucket, 100 ms burst clamped 16 KiB..16 MiB, 10 ms CV
  polling so `cancel()` never hangs. A non-zero limit disables the platform
  fast path so chunks are metered; enabling a limit mid-transfer only affects
  tasks that start afterwards (in-flight `copy_file_range` is one call).
- CLI never prompts: `--collision ask` is rejected (exit 2) and `ask` coming
  from a config file is downgraded to overwrite. `threads=0` in config falls
  back to `profile_defaults(profile).threads`.
- GUI: no `--src/--dst` => dashboard (Control Center + Manual Copy tabs);
  `--auto-start` with both => compact transfer view. Dialogs are ImGui modals
  driven by `GuiController::{collision_prompt,disk_space_prompt}`; answers go
  through `answer_collision/answer_disk_space` (prompt CV). Queue panel edits
  `TransferQueue`; drops mid-transfer call `enqueue`.
- Integration toggle links `dynacopy_integration` and defines
  `DYNACOPY_GUI_HAS_INTEGRATION` only when `DYNACOPY_BUILD_INTEGRATION=ON`;
  the agent is spawned as `dynacopy-agent --watch` (fork/setsid on POSIX,
  CreateProcess on Win32) and stopped on toggle-off/exit.
- GOTCHA: `dynacopy::profile_label()` already lives in `config.h`; a local
  helper with the same name is an ambiguous-call error.
- GOTCHA: GUI headless smoke test needs `xvfb-run -a` +
  `LIBGL_ALWAYS_SOFTWARE=1` (SDL_VIDEODRIVER=dummy cannot create a GL context).
- Tests: 21 total (19 when integration is off) — new `test_config`,
  `test_diskspace`, `test_collision`, `test_throttle`, `test_queue`. Debug,
  Release, ASan/UBSan and no-integration builds all green with WERROR.

Unrelated SUDA/PTX notes moved to `archive-suda.md`.
