# Organizer logistics

The restricted Logistics tab provides a shared checklist and activity log. Organizers can create items for a day, event, or location, assign a free-text owner, add notes, and mark items To do, In progress, or Done. Filters combine day, group, and status. Refresh loads other organizers' updates.

The first save creates a dedicated `Logistics` worksheet in the existing Google spreadsheet, with headers and a frozen header row. Payment cells are not modified. An existing tab with incompatible or missing headers blocks writes rather than overwriting data.

Each save appends a snapshot with an update ID, item ID, UTC timestamp, authenticated organizer email, scope, date, target, task, owner, status, and note. The latest appended snapshot determines the current checklist state; all earlier notes remain in the activity log. Private logs are loaded only after organizer authorization. Logs are not passed to the translation service.

A retained update ID makes retries idempotent; stale edits are rejected against the latest observed update. Writes are serialized within a server process. Google Sheets does not provide compare-and-swap across deployments: concurrent writers can still append snapshots based on the same previous version. Both updates remain in history, with the last sheet row defining the current state. Direct spreadsheet edits should preserve headers and identifiers.

Validation uses isolated fixtures; no test records are written to the production sheet.

Log cards also provide Edit and Delete controls. Editing replaces the selected row's task/context/status/note fields while preserving its original identity, timestamp, and author. Deletion clears A:K only for that update ID, without shifting other rows. The remaining latest entry determines checklist state; deleting the only entry removes that item. The portal requests confirmation before deletion and checks the full current row snapshot before editing/deleting. Existing logs are not changed during testing.

Log colors are selectable in the create/edit form: Neutral, Red, Blue, Green, Yellow, or Purple. Cards use matching tinted backgrounds, borders, and text labels; workflow status remains independent. Color persists in column L (`Color`), initialized on save. Existing A:K logs load as Neutral. An unrelated column L header blocks writes. Edit/delete ranges now include L so deleted color-only rows cannot remain. Subsequent updates inherit the item's color.
