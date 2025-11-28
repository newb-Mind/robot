-- public.joints definition

-- Drop table

-- DROP TABLE public.joints;

CREATE TABLE public.joints (
	id serial4 NOT NULL,
	j0 float8 NOT NULL,
	j1 float8 NOT NULL,
	j2 float8 NOT NULL,
	j3 float8 NOT NULL,
	j4 float8 NOT NULL,
	j5 float8 NOT NULL,
	created_at timestamptz DEFAULT now() NOT NULL,
	CONSTRAINT joints_pkey PRIMARY KEY (id)
);
CREATE INDEX ix_joints_id ON public.joints USING btree (id);


CREATE EXTENSION pg_trgm;

CREATE TABLE public.logs (
	id serial4 NOT NULL,
	service varchar(100) NOT NULL,
	"level" varchar(20) NOT NULL,
	message varchar(500) NOT NULL,
	created_at timestamptz DEFAULT now() NOT NULL,
	ts timestamptz NOT NULL,
	"event" varchar(255) NOT NULL,
	CONSTRAINT logs_pkey PRIMARY KEY (id)
);
CREATE INDEX idx_filter_sort ON public.logs USING btree (service, level, created_at DESC);
CREATE INDEX idx_message_trigram ON public.logs USING gin (message gin_trgm_ops);