# Bug log

Write one row per bug you fixed. A "bug" is one root cause; one complaint can point to two bugs,
and two complaints can point to the same bug.

| # | Complaint(s) | Symptom (what people saw) | Root cause (file, function, why it was wrong) | Fix | Test that proves it |
| --- | --- | --- | --- | --- | --- |
| 1 | C2 | VN Saturday did not show the 23:00 slot. | `src/slots.js`, `openHours`: it read only the normal `venue.closes` value and ignored configured late-closing days. | Use `lateClose.closes` when the date's weekday is configured for late closing; otherwise use the normal close. | `test/slots.test.js`: "VN-C1 on a Saturday also has the late 23:00 slot"; `test/my-rules.test.js`: "VN is open through the 23:00 slot on Friday" |
| 2 | C3 | Thursday's 17:00 box-cricket slot was priced at ₹800 instead of ₹1,400. | `src/pricing.js`, `priceFor`: the `hour > 17` check left the 17:00 start in the off-peak price band. | Include 17:00 in peak pricing with `hour >= 17`. | `test/pricing.test.js`: "weekday box cricket: off-peak before 17:00, peak from 17:00"; `test/my-rules.test.js`: "Thursday box cricket at 17:00 uses the peak price in paise" |
| 3 | C5 | A valid Indian mobile number entered with `+91` was rejected. | `src/phone.js`, `normalisePhone`: it checked only a space-stripped 10-digit input and did not remove hyphens or supported country/leading-zero prefixes. | Remove spaces and hyphens, strip the permitted prefix, validate the 10-digit mobile number, and return those digits for storage. | `test/holds.test.js`: "one phone number may hold at most 2 slots at a time, however it is written"; `test/my-rules.test.js`: "Indian mobile number formats normalize to the same 10 digits" and "a hold stores the normalized 10-digit Indian mobile number" |

## The migration I added

No migration was needed for the assigned C2, C3 and C5 fixes; they do not change the database schema.

## Replay results

- Self-check day 2026-11-28: paste the last line printed by `npm run replay -- data/replay-2026-11-28.jsonl`.
- Proof day 2026-12-05: paste the `fingerprint` line.

## One thing I learned

Two or three sentences.
