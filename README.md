# gell-metadata

Metadata snapshots and registries for gell: a registry of named definitions, and snapshots that describe an
application's types, events (actions and snapshots), param types (rules) and jobs.

Code is being migrated here from `gell-promote/gell-metadata`.

## Dependencies

The snapshots read what they describe from the dependency container (`deps`), as the application defines it:

- `types`: the domain TYPE registry (gell-discover Types)
- `registry`: the event registry (gell-discover Registry)
- `TYPES`: the application's compiled param types (gell-domain/type/compiler compile)
- `jobs`: the application's jobs, by name
- `logger`
