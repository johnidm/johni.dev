CREATE TABLE chat_logs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status TEXT NOT NULL CHECK (status IN ('ok', 'error')),
  question TEXT NOT NULL,
  answer TEXT,
  response_id TEXT,
  previous_response_id TEXT,
  model TEXT NOT NULL,
  duration_ms INTEGER NOT NULL,
  input_tokens INTEGER,
  output_tokens INTEGER,
  sources JSONB NOT NULL DEFAULT '[]'::jsonb,
  source_count INTEGER NOT NULL DEFAULT 0,
  top_score DOUBLE PRECISION,
  error_status INTEGER,
  error_code TEXT
);

CREATE INDEX chat_logs_created_at_idx ON chat_logs (created_at);
