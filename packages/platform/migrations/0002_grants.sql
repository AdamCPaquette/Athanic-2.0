-- What the tenant role may touch. Only tables that carry organization_id and the
-- tenant_isolation policy are granted; the sign-in tables (user, session, account,
-- verification, organization, member, invitation) are deliberately not, so a tenant query
-- cannot read them at all.
GRANT USAGE ON SCHEMA public TO athanic_app;--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON brands, brand_kits, brand_kit_assets, assets TO athanic_app;--> statement-breakpoint
-- Jobs are enqueued, read and cancelled by tenants; they are never deleted by them.
GRANT SELECT, INSERT, UPDATE ON jobs TO athanic_app;--> statement-breakpoint
-- Spend is append-only.
GRANT SELECT, INSERT ON spend_records TO athanic_app;
