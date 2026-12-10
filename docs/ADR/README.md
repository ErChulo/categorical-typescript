# ADR index

| ID | Decision | Status |
|---|---|---|
| [0001](adr/0001-pure-core-and-shell.md) | Separate pure core from the browser shell | Accepted |
| [0002](adr/0002-language-in-url.md) | Put the language in the URL, not only in state | Accepted |
| [0003](adr/0003-storage-adapter.md) | Storage behind an adapter, `localStorage` first | Superseded in part by 0006 |
| [0004](adr/0004-offline-single-file.md) | Build one inlined HTML file for offline use | Accepted |
| [0005](adr/0005-lesson-content-as-data.md) | Lesson content is versioned JSON data | Accepted |
| [0006](adr/0006-indexeddb-primary.md) | IndexedDB is the primary progress store | Accepted |
| [0007](adr/0007-attempts-and-workbench-drafts.md) | Attempts live in the progress record; drafts cannot unlock a module | Accepted |

New decisions go in this folder as `NNNN-short-name.md`. A material deviation from the owner
specification needs owner approval and a line in the decision.
