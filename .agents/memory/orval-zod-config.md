---
name: Orval zod codegen config
description: How to configure the zod orval output to avoid duplicate export errors in lib/api-zod
---

When the zod orval config uses `workspace: apiZodSrc`, orval auto-generates a barrel `lib/api-zod/src/index.ts` that accumulates `export *` lines across multiple codegen runs. This causes TS2308 "already exported a member" errors because the barrel ends up re-exporting from both `generated/api` (Zod schemas) AND `generated/types` (TypeScript interfaces), which share the same export names.

**Fix:** Remove `workspace` from the zod output config and use an absolute path for `target` instead:

```ts
output: {
  target: path.resolve(apiZodSrc, "generated", "api.ts"),  // absolute path, no workspace
  client: "zod",
  mode: "single",
  clean: true,
  // ...
}
```

Without `workspace`, orval does NOT auto-generate a barrel index.ts. Keep `lib/api-zod/src/index.ts` as a manually maintained file with a single line:
```ts
export * from "./generated/api";
```

**Why:** The `workspace` option causes orval to generate/update the workspace-level `index.ts` on every codegen run, appending new re-export lines without deduplication. Over multiple runs with different config variants, this leads to 3+ conflicting export sources.

**How to apply:** Any time you touch `lib/api-spec/orval.config.ts` for the zod section — keep `workspace` absent, use absolute `target` path, `mode: "single"`.
