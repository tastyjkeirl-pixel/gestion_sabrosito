CREATE TABLE IF NOT EXISTS app_state (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  payload JSONB NOT NULL,
  revision BIGINT NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS audit_log (
  id BIGSERIAL PRIMARY KEY,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  revision BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON audit_log(created_at DESC);

-- Estado inicial limpio. Se ejecuta una sola vez y nunca sobrescribe datos existentes.
INSERT INTO app_state (id, payload, revision, updated_by)
VALUES (
  1,
  '{"sites":["Chuquitanta","Pacífico"],"items":[],"suppliers":[],"purchases":[],"outputs":[],"transfers":[],"moves":[]}'::jsonb,
  1,
  'system'
)
ON CONFLICT (id) DO NOTHING;


-- Comprobantes de compras: archivos persistidos en PostgreSQL (no en el navegador).
CREATE TABLE IF NOT EXISTS purchase_attachments (
  id BIGSERIAL PRIMARY KEY,
  purchase_id BIGINT NOT NULL,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  content BYTEA NOT NULL,
  size_bytes BIGINT NOT NULL,
  uploaded_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_purchase_attachments_purchase ON purchase_attachments(purchase_id);
