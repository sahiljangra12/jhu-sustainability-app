## GitHub Pages domain

Keep `CNAME` tracked at this exact path with only `sustainability.sahillab.com` (no scheme, slash, whitespace or final newline). Preserve it during rebuilds, cleanup and deployments. Keep `.github/workflows/protect-cname.yml` intact. Before committing or pushing, verify the staged file with `test "$(git rev-parse :CNAME)" = "$(printf %s sustainability.sahillab.com | git hash-object --stdin)"`. If it differs, resolve the discrepancy before publishing. For an explicitly requested domain migration, update the workflow, both instruction files and the domain together.
