# Verify package entry files

The workspace build checks the published entry points declared by each package.
Resolve unprefixed `main`, `module`, `types`, `svelte`, and `bin` paths within
the package, since those fields commonly omit the leading `./`. The checker
requires the resulting entry to be a file. The export traversal continues to
inspect explicit relative targets inside conditional maps.

A disposable package fixture exercises valid entries, missing unprefixed
entries, and a directory used in place of an entry file. The script tests and
the export check against the existing local build outputs passed. Those
checks cover on-disk package entries.
