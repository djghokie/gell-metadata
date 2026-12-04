# gell-metadata

Metadata snapshots for gell: snapshots that describe an
application's types, events (actions and snapshots), param types (rules) and jobs.

Code is being migrated here from `gell-promote/gell-metadata`.

## Dependencies

The snapshots read what they describe from the dependency container (`deps`), as the application defines it:

- `types`: the domain TYPE registry (gell-discover Types)
- `events`: the action modules, by name (gell-registry Registry, e.g. gell-discover's `events`)
- `snapshots`: the snapshot modules, by name (gell-registry Registry, e.g. gell-discover's `snapshots`)
- `TYPES`: the application's compiled param types (gell-domain/type/compiler compile)
- `jobs`: the application's jobs, by name
- `logger`
