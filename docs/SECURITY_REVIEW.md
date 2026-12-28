# Security and privacy review

Done by the author and automated tests. No outside review.

| Area | Finding |
|---|---|
| Hosting | Static files. No server code, no secret in the repository |
| Student data | Stays in the browser. Version 3 does not read it for research |
| Planning workspace | IndexedDB on the device. Not uploaded. Anyone who can use the device can read it |
| Simulated example | Memory only. Import, restore and analysis each refuse to mix it with real records |
| Role list in the app | A preview, and labeled so. It is not access control |
| Station codes | Hold the station ID and the kind of building. The app does not record scans |
| Imported files | Text is escaped. Tested with script in a cell |
| Exports | Cells that could run as formulas are stored as text |
| Change history | Each line holds the fingerprint of the one before. An altered backup is refused. It is not a signature |
| Database 003 | Not connected. Tests cover strangers, revoked accounts, forged approval, editing weights, messages to comparison stations, blind roles, small groups, withdrawal and rollback |
| Not collected | JHED IDs, passwords, grades, location history |

## Open points

- No protected storage has been approved for research records.
- No penetration test.
- Lessons and quizzes keep a score on the device only.
