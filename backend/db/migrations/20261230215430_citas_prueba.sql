-- migrate:up
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE citas_prueba (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  barbero_id uuid NOT NULL,
  inicio timestamptz NOT NULL,
  fin timestamptz NOT NULL,
  estado text NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'confirmada', 'atendida', 'no_llego', 'cancelada', 'reprogramada')),
  CONSTRAINT citas_prueba_fin_despues CHECK (fin > inicio),
  CONSTRAINT citas_prueba_sin_traslape EXCLUDE USING gist (
    barbero_id WITH =,
    tstzrange(inicio, fin, '[)') WITH &&
  ) WHERE (estado IN ('pendiente', 'confirmada'))
);

-- migrate:down
DROP TABLE citas_prueba;