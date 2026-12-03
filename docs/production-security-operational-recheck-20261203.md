# Production security and operational recheck — 3 December 2026

Project: `flvdudmdltjjdjkdngbv` (KasUsaha Lite, ap-southeast-1)  
Repository: `wandi0917/kasusaha-lite`  
Scope: read-only Supabase Production inspection and GitHub workflow review. No production rows, credentials, schema, payment settings, or feature flags were changed.

## Executive result

- Supabase Security Advisor: 22 RLS-enabled tables without policies; one `SECURITY DEFINER` function executable by `anon`; 24 function signatures executable by `authenticated`.
- Live privilege checks confirmed all 22 no-policy tables have no direct `anon` or `authenticated` table privileges. These findings remain fail-closed; do not add broad policies.
- Of the 24 authenticated-executable SECURITY DEFINER functions, 23 contain an `auth.uid()` identity check. The remaining function is the public catalog eligibility predicate described below. All 24 have an explicitly fixed empty `search_path`.
- The single anon-executable function is `public.kasusaha_marketplace_product_is_public(bigint)`. It is intentionally available to anonymous catalog visitors and returns only a boolean. Its predicate requires an active product, a valid Owner/workspace relationship, and either an active 31-day trial or an active verified paid license with a processed verified payment event and no payment-review flag. It uses an empty `search_path`. Do not revoke anon execution without replacing the public listing check with an equivalent safe design.
- Performance Advisor: 26 unused indexes (informational) and one multiple-permissive-policy finding on `public.produk` SELECT. No indexes or policies were changed.
- Health Advisor: no findings.
- Six critical Supabase Edge Function sources match their corresponding `main` branch files byte-for-byte: `midtrans-webhook` v48, `create-midtrans-payment` v65, `activate-kasusaha-license` v17, `biteship-create-shipment` v31, `employee-device-activation` v51, and `platform-marketplace-finance` v20.
- Four GitHub Actions workflows on main commit `10174c03b2a97bbc50ad8182946d6ad1773ab4e2` completed successfully: application validation, static validation, Edge Function source checks, and desktop/mobile navigation browser tests. The browser test runs against a local server and does not prove authenticated Production workflows.
- The latest inspected scheduled backup run failed at PostgreSQL `pg_dump`: the Session Pooler URI shape passed preflight, but PostgreSQL rejected database password authentication. The Storage download, encryption, verification, and artifact upload steps were skipped. No successful backup artifact was produced by that run.

## RLS no-policy disposition

The 22 Security Advisor findings were checked against live table privileges. The affected tables have RLS enabled and no direct grants to `anon` or `authenticated`; this is intentional server-only isolation. Keep these tables closed. If a future client feature needs access, use a narrowly scoped RPC or Edge Function with explicit ownership and role checks.

## SECURITY DEFINER disposition

The 23 identity-bound authenticated RPCs remain callable by `authenticated` because their application flows require them; each inspected function fixes `search_path` to an empty path. Do not globally revoke EXECUTE or convert functions to SECURITY INVOKER without reviewing private-schema dependencies and testing Owner, Employee, buyer, seller, and unrelated-user boundaries.

The public catalog predicate is the sole anon-executable SECURITY DEFINER function. Its result is a boolean rather than row data. This is required by the public product visibility flow, which must evaluate eligibility without a visitor login. Keep its predicate narrow and regression-test both paid-license and trial listing cases.

## Performance and health

The 26 unused indexes are not sufficient evidence for removal, particularly because newer finance and licensing paths have low traffic. Collect representative workload and query-plan evidence before considering index changes.

The `public.produk` SELECT multiple-permissive-policy finding involves seller-owned product visibility and public active-product visibility. Do not combine or remove either policy until both seller management and anonymous public listing behavior are tested.

No Health Advisor findings were returned.

## Production data and payment caution

The read-only count check returned 3 `marketplace_orders`, 3 `marketplace_order_items`, 1 commission-ledger row, 0 payout-ledger rows, and 2 active KasUsaha licenses. Six Midtrans payment-event rows were present. These counts do not establish that the rows represent real-money Production transactions or that the full customer purchase lifecycle has been tested. Seller payout remains unimplemented/unverified; physical marketplace Production payments must remain gated off until seller payout, refund/return handling, and reconciliation are complete.

## Backup blocker — action required

The backup workflow's required-secret and Session Pooler URI-shape checks passed. The database connection then failed with PostgreSQL `password authentication failed` for the pooler user. Consequently, no database dump or encrypted artifact was created in that run.

Required operator action:
1. In Supabase Dashboard, open Project Settings → Database → Connect → Session pooler and obtain the current connection URI.
2. Confirm/reset the database password only after identifying any other consumers of that database password.
3. Update GitHub Actions secret `SUPABASE_DB_URL` directly in repository Settings. Never paste the URI or password into code, issues, logs, or chat.
4. Run the read-only database connection diagnostic, then run Encrypted Supabase backup.
5. Confirm a successful run and encrypted artifact; subsequently perform a restore drill into a separate test project.

Do not change the production database password or any GitHub secret through this audit. A scheduled workflow is not evidence of a successful backup.

## Remaining manual and runtime verification

- Supabase Auth leaked-password protection was previously reported disabled; it must be enabled and verified in Supabase Dashboard. This setting was not changed by this audit.
- No real authenticated Owner/Employee/buyer/seller negative-access test was performed in this recheck.
- No new Midtrans Sandbox purchase-to-license end-to-end test was performed.
- No backup restore drill was performed.
- No live seller payout or Biteship shipment was initiated.
- No production migration, payment, payout, license, secret, or feature-flag setting was changed.

This report is a read-only evidence update, not a declaration that KasUsaha Lite is ready for mass sale.
