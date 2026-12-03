# 0007: No Rust until a measured bottleneck

- **Status:** Accepted (2026-12-03)
- **Context:** The workload is I/O-bound: waiting on AI provider APIs. A third language costs hiring, tooling and review time.
- **Decision:** Don't introduce Rust. Revisit only when profiling at real volume shows either of these:
  - one CPU-bound step above about 30% of worker time
  - a throughput target missed by 2× after Python optimisation

  If either happens, build a PyO3 extension for that single function, behind its existing Python interface.
- **Consequences:** None now. The trigger is written down so the decision is made from measurements.
