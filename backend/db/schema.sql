\restrict dbmate

-- Dumped from database version 17.12 (Debian 17.12-1.pgdg13+1)
-- Dumped by pg_dump version 17.12

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: btree_gist; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA public;


--
-- Name: EXTENSION btree_gist; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION btree_gist IS 'support for indexing common datatypes in GiST';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: citas_prueba; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.citas_prueba (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    barbero_id uuid NOT NULL,
    inicio timestamp with time zone NOT NULL,
    fin timestamp with time zone NOT NULL,
    estado text DEFAULT 'pendiente'::text NOT NULL,
    CONSTRAINT citas_prueba_estado_check CHECK ((estado = ANY (ARRAY['pendiente'::text, 'confirmada'::text, 'atendida'::text, 'no_llego'::text, 'cancelada'::text, 'reprogramada'::text]))),
    CONSTRAINT citas_prueba_fin_despues CHECK ((fin > inicio))
);


--
-- Name: schema_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.schema_migrations (
    version character varying NOT NULL
);


--
-- Name: citas_prueba citas_prueba_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.citas_prueba
    ADD CONSTRAINT citas_prueba_pkey PRIMARY KEY (id);


--
-- Name: citas_prueba citas_prueba_sin_traslape; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.citas_prueba
    ADD CONSTRAINT citas_prueba_sin_traslape EXCLUDE USING gist (barbero_id WITH =, tstzrange(inicio, fin, '[)'::text) WITH &&) WHERE ((estado = ANY (ARRAY['pendiente'::text, 'confirmada'::text])));


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- PostgreSQL database dump complete
--

\unrestrict dbmate


--
-- Dbmate schema migrations
--

INSERT INTO public.schema_migrations (version) VALUES
    ('20261230215430');
