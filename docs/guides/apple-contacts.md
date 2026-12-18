# Apple Contacts from a Mac

The `apple-contacts` source kind brings the address book on your Mac into your brain: one private contact page per
contact under `contacts/apple/`. It reads through 10xBrain Helper, the small app on your Mac that already serves
[iMessage](apple-setup.md), over the network: the helper answers `GET /v1/contacts/changes` with a read:contacts
token, and 10xbrain pulls the changes every 15 minutes.

What it does on day one:

- **Contact pages.** Each contact gets a page with its name, emails, phones (with labels such as "mobile"), company,
  job title and Contacts groups (as tags). A contact with no email and no phone gets no page.
- **Exact links to your people pages.** When a contact's email or phone equals the email or phone on exactly one
  person page in your brain, the contact page is linked to that person (an identity link, the same kind
  `10xbrain dedupe confirm` makes). Names never match: two people called Alice stay two people. `10xbrain dedupe reject`
  on a contact and person pair removes the link, and that pair is never linked again.
- **Facts on that person page.** The matched `people/` page gets rows in its `## Facts` section, one each for the
  company, the job title and every group name (`Company: …`, `Job title: …`, `Contacts group: …`), with the
  source `apple-contacts:<id>`. Phones, emails, the nickname and the contact id stay on the owner-only contact page and
  never reach a `people/` page. Nothing outside the Facts section changes: not your text, not the frontmatter, not
  the page's trust tier. Only this source updates or retires its own rows; a claim you saved yourself with the same
  text is left alone, and the source does not add a copy of it.
- **Questions it cannot settle go to you.** A contact whose email or phone belongs to two or more people is not linked;
  `10xbrain sync status --source <id>` lists it under identity reviews until you decide.
- **`whois` by phone.** `10xbrain whois "+1 555 555 0100"` finds the person whose `phone` or `phones` holds that
  number in any format.

What it does not do: syncing never copies phones or emails onto people pages and never extracts facts from contact
cards, and it writes to Contacts only if you switch on [enrichment](#filling-in-contacts-from-your-brain), which only
adds. Changing a contact is a separate, owner-only command that is off by default; see
[Changing contacts](#changing-contacts).

## Privacy

- **Owner-only.** The source is registered with `owner_only: true`: only you read its pages (the CLI on the brain's
  machine, and agents whose credentials are bound to you as the owner). See
  [owner-only sources](access-designations.md#owner-only-sources-owner_only).
- **Private and database-only.** Every contact page is `visibility: private` and lives only in the database, even on a
  brain with a Git repository: no contact page is written to a checkout, committed or pushed.
- **The token stays in one file.** The read:contacts token is read only from the 0600 JSON file the source names
  (`{"accessToken": "..."}`), never from the environment, a flag or a URL, and never printed or logged.

## Register and sync

```bash
10xbrain sources add contacts-mac --kind apple-contacts \
  --helper-host <the helper's address> --token-file /path/to/contacts-token.json
10xbrain sync --source contacts-mac
```

10xBrain Helper answers the Contacts route only on its own Mac (`127.0.0.1`) and on its Tailscale address, for the
peers it lists. Point `--helper-host` at one of those, directly or through `--proxy`, so the token and the contacts
travel only inside the Mac or inside Tailscale's encrypted tunnel, never in plain text across a local network.

Options: `--helper-port <port>` (default 8792), `--proxy socks5h://<host>:<port>` (the proxy resolves the helper's
host name; no credentials in the URL), `--contacts-dir <dir>` (default `contacts/apple`), `--sync-interval-min <n>`
(default 15), `--no-federated` (keep contact pages out of unqualified reads), `--record auto|git|database` and `--dir
<checkout>` (where the source's records live; contact pages are private, so they stay in the database either way).
`--token-env` is refused for this kind.

The first run reads the whole address book; later runs read only what changed since the saved cursor. Phone numbers
written without a country code are read as `identity.phone_country_code` (default `1`):
`10xbrain config set identity.phone_country_code 44`. `--reset-checkpoint` is refused for this source; use
`10xbrain sync --source <id> --full` to read every contact again.

## How changes and deletions are applied

- A changed contact rewrites its page; an unchanged one writes nothing.
- A contact deleted in Contacts soft-deletes its page, which `10xbrain restore <slug> --source-id <id>` can bring back during the purge
  window. Its identity link is removed and its rows on the person page are retired (struck in the Facts section; a
  retirement is not a `forget`, so the rows come back when the contact does). A lost match or a group left retires
  the same way; a changed company or job title replaces its row.
- A full re-read (the first run, `10xbrain sync --source <id> --full`, or the helper forgetting the cursor) deletes a page
  for a missing contact only when the helper says the snapshot was complete.
- **Delete floor.** A full re-read that holds no contact with an email or phone, would delete every contact, or would
  delete more than 20% of the source's contacts, writes nothing and stops with `apple_contacts_delete_floor`. An incremental pull applies its changes but keeps the
  deletions it was sent pending until the end of the run; if they are more than 20% of the source's contacts, or all
  of them, none is applied, they stay pending (`10xbrain sync status --source <id>` shows them under `held_deletes`) and the
  run ends with the same error. A contact edited down to no email and no phone counts as a deletion. A contact that comes back cancels its pending deletion. No row on a person page is
  retired by a held run, or by a full re-read that did not end complete.

## Changing contacts

`10xbrain apple-contacts write <verb>` sends one change to 10xBrain Helper's write route, signed with your owner key. Every
call carries your own words as `--owner-instruction`, which the helper keeps in its journal. The helper saves a copy of
every contact once a day before the first change, reads each card back after saving it, and can undo a whole batch
(`10xbrain-apple-helper contacts-restore --batch <id>` at the Mac). See the helper's
[Changing contacts](../../apple/helper/README.md#changing-contacts).

- Verbs that only add: `fill` (an empty field), `add-value` (an email or phone), `create`, `group-add`.
- Verbs that change or remove: `set` (with `--expect <the value now>`), `remove-value`, `group-remove`, `delete`
  (with `--expect-json`, the card as last read) and `merge --card <keep> --from <remove>`.
- `10xbrain apple-contacts status` shows the switches and the helper it would use, without calling it.

Three switches, all off by default:

1. `10xbrain config set apple_contacts.write on`. While it is `off`, every write refuses; `dry_run` prints the request and
   sends nothing.
2. `10xbrain config set apple_contacts.destructive_writes on` lets the change-or-remove verbs through.
3. At the Mac, `10xbrain-apple-helper contacts-write on`.

The owner key lives in a 0600 JSON file, `{"key_name": "<name>", "seed": "<32-byte Ed25519 seed, base64url>"}`, named
with `10xbrain config set apple_contacts.owner_key_file <absolute path>`. Register its public half at the Mac with
`10xbrain-apple-helper contacts-write key add --name <name> --public-key-file <path>`.

## Filling in contacts from your brain

After each pull that finishes cleanly, 10xbrain can send one batch of additions to your cards, using only what your own
brain already knows. It never changes or removes anything already on a card, never deletes or merges, and never asks
an outside service.

- **Empty company and job title:** filled from the one person page the card is linked to (its `company` and `role`,
  or a `Company:` / `Job title:` fact another writer left there). When those disagree, nothing is filled.
- **Emails and phones you confirmed:** added beside the card's own, when they come from your Google Contacts entry that
  shares an email or phone with that card alone, or from a fact on the linked person page that you stated, confirmed
  or curated and that is written as `Email: <address>` or `Phone: <number>` and nothing else (an address or number
  mentioned inside other text is never taken, nor is a fact whose validity has ended). Never a value another card
  already has, or one an extractor guessed from mail or the web.
- **New cards, only if you switch them on** (`10xbrain config set apple_contacts.enrich.create_cards true`; off by
  default): at most 10 a run (the helper allows 50 a day), for a Google Contacts entry that no card shares a value with
  and whose email or phone matches exactly one person page. The helper puts each one in the group "Added by 10xBrain".
- A card linked to two or more people gets nothing until you settle who it is.

Switches, all off by default:

1. `10xbrain config set apple_contacts.enrich dry_run` works out the batch after each pull and records it without sending.
   `on` sends it, and also needs `apple_contacts.write` = `on`.
2. `10xbrain config set apple_contacts.write_token_file <absolute path>` names a 0600 file holding the helper's
   `write:contacts:enrich` token as `{"accessToken": "..."}`. That token can only create, fill and add.

`10xbrain apple-contacts enrich status` shows the last run: each change, the page its value came from, and what the
helper did with it (the record keeps no email or phone). `10xbrain apple-contacts enrich dry-run` lists what the next run
would send, values included, and sends nothing. Every change has a fixed key, so a run that is cut off and repeated
never applies a change twice; `10xbrain-apple-helper contacts-restore --batch <id>` at the Mac undoes a batch.

## Errors

### apple_contacts_write_off

Contacts writes are off, on this brain (`apple_contacts.write` is not `on`) or at the Mac (`contacts-write off`).
Nothing was changed. Turn on the one the message names.

### apple_contacts_destructive_off

A verb that changes or removes what is on a card was refused because `apple_contacts.destructive_writes` is not `on`.
Nothing was changed.

### apple_contacts_owner_key_file

The owner key file is not set, missing, a symlink, readable by group or others, or does not hold a key name and a
32-byte seed. Fix the file (`chmod 600`) and run the command again.

### apple_contacts_write_token_file

The enrichment token file is missing, is not 0600 or does not hold `{"accessToken": "..."}`.

### apple_contacts_backup_failed

The helper could not save its daily copy of the contacts, so it changed nothing. Check disk space on the Mac, then
send the command again.

### apple_contacts_bad_request

The command or the batch was malformed (a missing flag, bad JSON, or a field the helper does not know). The message says
what. Nothing was changed.

### apple_contacts_not_allowed

10xBrain Helper is running but macOS has not allowed it to read Contacts. On the Mac, click OK on "10xBrain Helper would
like to access your contacts", or switch 10xBrain Helper on in System Settings > Privacy & Security > Contacts. Then run
`10xbrain sync --source <id>`.

### apple_contacts_unauthorized

The helper refused the token (401, or 403 `insufficient_scope`). For a write, it refused the owner key (an unknown
key, a clock more than 60 seconds off, or a reused nonce) or a token without `write:contacts:enrich`. For a sync, put a token the helper issued with the
read:contacts scope in the source's token file, `chmod 600` it, and sync again.

### apple_contacts_token_file

The token file is missing, is a symlink or not a regular file, is readable or writable by group or others, or does not
hold `{"accessToken": "..."}`. Fix the file (owned by the user that runs 10xbrain, `chmod 600`) and sync again.

### apple_contacts_unreachable

The helper answered 503, timed out or could not be reached, after retries at 1, 4 and 15 seconds. The saved cursor is
unchanged, so the next pull continues from it. Check that the Mac is awake, 10xBrain Helper is running and any proxy is
up.

### apple_contacts_helper_error

The helper answered with a status 10xbrain does not expect, or kept returning snapshot pages. Nothing more was written.
Check that 10xBrain Helper and the 10xBrain CLI are both up to date; if it repeats, report it with `10xbrain doctor --json`.

### apple_contacts_delete_floor

The run would have deleted more than 20% of the source's contacts, or all of them. No contact was deleted: a full
re-read wrote nothing, and an incremental pull kept the deletions pending. Check Contacts on the Mac and that the
helper can read it, then sync again; contacts that come back cancel their deletions. If the deletions are real, run
the sync once with `TENX_ALLOW_MASS_RECONCILE=1`; deleting every contact never passes.

### apple_contacts_disabled

10xBrain Helper has its Contacts source turned off. On the Mac, set `sources.contacts.enabled` to `true` in the helper's
`config.json` (the running helper picks it up on its next request), then sync again.

### apple_contacts_config

The source has no helper host, or its proxy is not `socks5h://host:port` (credentials in the URL are refused). Re-add
the source with the right `--helper-host` and `--proxy`.
