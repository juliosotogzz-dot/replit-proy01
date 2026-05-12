--
-- PostgreSQL database dump
--

\restrict 5xfPgN9m545cQdXbEx5QXhccY053o5cmbAx3VRqFClewm2fhm9Us4daQVPg57Hj

-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: employee_classification; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.employee_classification AS ENUM (
    'Recepcionista',
    'Supervisor',
    'Mecánico',
    'Chofer',
    'Administrador'
);


ALTER TYPE public.employee_classification OWNER TO postgres;

--
-- Name: quote_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.quote_status AS ENUM (
    'Borrador',
    'Aprobada',
    'Cancelada'
);


ALTER TYPE public.quote_status OWNER TO postgres;

--
-- Name: work_order_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.work_order_status AS ENUM (
    'Abierta',
    'En Proceso',
    'Cerrada'
);


ALTER TYPE public.work_order_status OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: customers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.customers (
    id integer NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    email character varying(150),
    phone character varying(30),
    address text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.customers OWNER TO postgres;

--
-- Name: customers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.customers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.customers_id_seq OWNER TO postgres;

--
-- Name: customers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.customers_id_seq OWNED BY public.customers.id;


--
-- Name: employee_classifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_classifications (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.employee_classifications OWNER TO postgres;

--
-- Name: employee_classifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_classifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employee_classifications_id_seq OWNER TO postgres;

--
-- Name: employee_classifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_classifications_id_seq OWNED BY public.employee_classifications.id;


--
-- Name: employees; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employees (
    id integer NOT NULL,
    employee_number character varying(50) NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    classification character varying(100) NOT NULL,
    email character varying(150),
    phone character varying(30),
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.employees OWNER TO postgres;

--
-- Name: employees_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employees_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employees_id_seq OWNER TO postgres;

--
-- Name: employees_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employees_id_seq OWNED BY public.employees.id;


--
-- Name: quote_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.quote_items (
    id integer NOT NULL,
    quote_id integer NOT NULL,
    service_id integer NOT NULL,
    service_detail_id integer,
    description character varying(300) NOT NULL,
    unit_price numeric(10,2) NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    subtotal numeric(12,2) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.quote_items OWNER TO postgres;

--
-- Name: quote_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.quote_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.quote_items_id_seq OWNER TO postgres;

--
-- Name: quote_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.quote_items_id_seq OWNED BY public.quote_items.id;


--
-- Name: quotes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.quotes (
    id integer NOT NULL,
    quote_number character varying(50) NOT NULL,
    customer_id integer NOT NULL,
    vehicle_model_id integer NOT NULL,
    vehicle_plate character varying(20),
    vehicle_year integer,
    vehicle_vin character varying(50),
    notes text,
    status public.quote_status DEFAULT 'Borrador'::public.quote_status NOT NULL,
    created_by_id integer NOT NULL,
    total_amount numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.quotes OWNER TO postgres;

--
-- Name: quotes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.quotes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.quotes_id_seq OWNER TO postgres;

--
-- Name: quotes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.quotes_id_seq OWNED BY public.quotes.id;


--
-- Name: service_details; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.service_details (
    id integer NOT NULL,
    service_id integer NOT NULL,
    model_id integer NOT NULL,
    category_id integer NOT NULL,
    base_price numeric(10,2) NOT NULL,
    estimated_hours numeric(5,2),
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.service_details OWNER TO postgres;

--
-- Name: service_details_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.service_details_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.service_details_id_seq OWNER TO postgres;

--
-- Name: service_details_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.service_details_id_seq OWNED BY public.service_details.id;


--
-- Name: services_master; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.services_master (
    id integer NOT NULL,
    code character varying(50) NOT NULL,
    name character varying(200) NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.services_master OWNER TO postgres;

--
-- Name: services_master_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.services_master_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.services_master_id_seq OWNER TO postgres;

--
-- Name: services_master_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.services_master_id_seq OWNED BY public.services_master.id;


--
-- Name: session; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.session (
    sid character varying NOT NULL,
    sess json NOT NULL,
    expire timestamp(6) without time zone NOT NULL
);


ALTER TABLE public.session OWNER TO postgres;

--
-- Name: vehicle_brands; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vehicle_brands (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.vehicle_brands OWNER TO postgres;

--
-- Name: vehicle_brands_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.vehicle_brands_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.vehicle_brands_id_seq OWNER TO postgres;

--
-- Name: vehicle_brands_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.vehicle_brands_id_seq OWNED BY public.vehicle_brands.id;


--
-- Name: vehicle_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vehicle_categories (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.vehicle_categories OWNER TO postgres;

--
-- Name: vehicle_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.vehicle_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.vehicle_categories_id_seq OWNER TO postgres;

--
-- Name: vehicle_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.vehicle_categories_id_seq OWNED BY public.vehicle_categories.id;


--
-- Name: vehicle_models; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vehicle_models (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    brand_id integer NOT NULL,
    category_id integer NOT NULL,
    year integer,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.vehicle_models OWNER TO postgres;

--
-- Name: vehicle_models_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.vehicle_models_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.vehicle_models_id_seq OWNER TO postgres;

--
-- Name: vehicle_models_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.vehicle_models_id_seq OWNED BY public.vehicle_models.id;


--
-- Name: work_order_item_mechanics; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.work_order_item_mechanics (
    work_order_item_id integer NOT NULL,
    mechanic_id integer NOT NULL,
    assigned_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.work_order_item_mechanics OWNER TO postgres;

--
-- Name: work_order_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.work_order_items (
    id integer NOT NULL,
    work_order_id integer NOT NULL,
    service_id integer NOT NULL,
    description character varying(300) NOT NULL,
    unit_price numeric(10,2) NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    subtotal numeric(12,2) NOT NULL,
    is_completed boolean DEFAULT false NOT NULL,
    completed_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.work_order_items OWNER TO postgres;

--
-- Name: work_order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.work_order_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.work_order_items_id_seq OWNER TO postgres;

--
-- Name: work_order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.work_order_items_id_seq OWNED BY public.work_order_items.id;


--
-- Name: work_order_services_completed; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.work_order_services_completed (
    id integer NOT NULL,
    work_order_item_id integer NOT NULL,
    completed_by_id integer NOT NULL,
    completed_at timestamp without time zone DEFAULT now() NOT NULL,
    notes text
);


ALTER TABLE public.work_order_services_completed OWNER TO postgres;

--
-- Name: work_order_services_completed_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.work_order_services_completed_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.work_order_services_completed_id_seq OWNER TO postgres;

--
-- Name: work_order_services_completed_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.work_order_services_completed_id_seq OWNED BY public.work_order_services_completed.id;


--
-- Name: work_orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.work_orders (
    id integer NOT NULL,
    order_number character varying(50) NOT NULL,
    quote_id integer NOT NULL,
    customer_id integer NOT NULL,
    vehicle_model_id integer NOT NULL,
    vehicle_plate character varying(20),
    vehicle_year integer,
    vehicle_vin character varying(50),
    status public.work_order_status DEFAULT 'Abierta'::public.work_order_status NOT NULL,
    notes text,
    total_amount numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    created_by_id integer NOT NULL,
    closed_by_id integer,
    closed_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.work_orders OWNER TO postgres;

--
-- Name: work_orders_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.work_orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.work_orders_id_seq OWNER TO postgres;

--
-- Name: work_orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.work_orders_id_seq OWNED BY public.work_orders.id;


--
-- Name: customers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customers ALTER COLUMN id SET DEFAULT nextval('public.customers_id_seq'::regclass);


--
-- Name: employee_classifications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_classifications ALTER COLUMN id SET DEFAULT nextval('public.employee_classifications_id_seq'::regclass);


--
-- Name: employees id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees ALTER COLUMN id SET DEFAULT nextval('public.employees_id_seq'::regclass);


--
-- Name: quote_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_items ALTER COLUMN id SET DEFAULT nextval('public.quote_items_id_seq'::regclass);


--
-- Name: quotes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quotes ALTER COLUMN id SET DEFAULT nextval('public.quotes_id_seq'::regclass);


--
-- Name: service_details id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.service_details ALTER COLUMN id SET DEFAULT nextval('public.service_details_id_seq'::regclass);


--
-- Name: services_master id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.services_master ALTER COLUMN id SET DEFAULT nextval('public.services_master_id_seq'::regclass);


--
-- Name: vehicle_brands id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehicle_brands ALTER COLUMN id SET DEFAULT nextval('public.vehicle_brands_id_seq'::regclass);


--
-- Name: vehicle_categories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehicle_categories ALTER COLUMN id SET DEFAULT nextval('public.vehicle_categories_id_seq'::regclass);


--
-- Name: vehicle_models id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehicle_models ALTER COLUMN id SET DEFAULT nextval('public.vehicle_models_id_seq'::regclass);


--
-- Name: work_order_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_order_items ALTER COLUMN id SET DEFAULT nextval('public.work_order_items_id_seq'::regclass);


--
-- Name: work_order_services_completed id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_order_services_completed ALTER COLUMN id SET DEFAULT nextval('public.work_order_services_completed_id_seq'::regclass);


--
-- Name: work_orders id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_orders ALTER COLUMN id SET DEFAULT nextval('public.work_orders_id_seq'::regclass);


--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.customers (id, first_name, last_name, email, phone, address, is_active, created_at, updated_at) FROM stdin;
1	Ana	García	ana.garcia@gmail.com	555-1001	Av. Insurgentes 450, CDMX	t	2026-04-02 17:55:54.248622	2026-04-02 17:55:54.248622
2	Pedro	López	pedro.lopez@outlook.com	555-1002	Calle Reforma 123, Guadalajara	t	2026-04-02 17:55:54.248622	2026-04-02 17:55:54.248622
3	Sofía	Martínez	sofia.martinez@yahoo.com	555-1003	Blvd. Juárez 78, Monterrey	t	2026-04-02 17:55:54.248622	2026-04-02 17:55:54.248622
\.


--
-- Data for Name: employee_classifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employee_classifications (id, name, description, created_at) FROM stdin;
1	Recepcionista	Personal de recepción y atención al cliente	2026-04-02 18:45:27.619995
4	Administrador	Administración del sistema y gestión general	2026-04-02 18:45:27.619995
5	Prueba	Clasificacion test	2026-04-02 19:20:54.812753
7	Ayudante	Ayudante General	2026-04-02 20:24:35.686605
9	Electrico	Electrico	2026-04-06 23:22:08.389934
10	Carrocero	Carrocero automotriz	2026-04-06 23:28:50.125268
11	Mecánico	Mecánico General	2026-04-07 00:28:21.720185
\.


--
-- Data for Name: employees; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employees (id, employee_number, first_name, last_name, classification, email, phone, is_active, created_at, updated_at) FROM stdin;
1	EMP001	Carlos	Mendoza	Administrador	carlos.mendoza@autodinamic.mx	555-0101	t	2026-04-02 17:55:40.969802	2026-04-02 17:55:40.969802
2	EMP002	Laura	Torres	Recepcionista	laura.torres@autodinamic.mx	555-0102	t	2026-04-02 17:55:40.969802	2026-04-02 17:55:40.969802
3	EMP003	Roberto	Díaz	Supervisor	roberto.diaz@autodinamic.mx	555-0103	t	2026-04-02 17:55:40.969802	2026-04-02 17:55:40.969802
10	ADM001	Carlos 	Roman	Recepcionista	\N	\N	t	2026-04-06 23:09:19.313435	2026-04-06 23:09:19.313435
20	MCN001	Leo	Tuercas	Mecánico	\N	\N	t	2026-04-07 00:28:45.603412	2026-04-07 00:28:45.603412
5	EMP005	Javier	Chavelo	Mecánico	javier.reyes@autodinamic.mx	555-0105	f	2026-04-02 17:55:40.969802	2026-04-07 00:30:34.229
22	MCN002	Ross	Zamba	Mecánico	\N	\N	t	2026-04-07 00:32:05.313146	2026-04-07 00:32:05.313146
\.


--
-- Data for Name: quote_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.quote_items (id, quote_id, service_id, service_detail_id, description, unit_price, quantity, subtotal, created_at) FROM stdin;
1	1	1	1	Cambio de Aceite y Filtro - Toyota Corolla 2022	450.00	1	450.00	2026-04-02 17:57:34.737775
2	1	2	4	Revisión de Frenos - Toyota Corolla 2022	850.00	1	850.00	2026-04-02 17:57:34.737775
3	2	1	3	Cambio de Aceite y Filtro - VW Jetta 2021	440.00	1	440.00	2026-04-02 17:57:34.737775
4	2	2	5	Revisión de Frenos - VW Jetta 2021	850.00	1	850.00	2026-04-02 17:57:34.737775
5	4	1	\N	Cambio de aceite sintético	350.00	1	350.00	2026-04-02 18:38:39.558793
\.


--
-- Data for Name: quotes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.quotes (id, quote_number, customer_id, vehicle_model_id, vehicle_plate, vehicle_year, vehicle_vin, notes, status, created_by_id, total_amount, created_at, updated_at) FROM stdin;
1	COT-2026-001	1	1	ABC-1234	2022	\N	Cliente solicita revisión completa	Aprobada	2	1300.00	2026-04-02 17:57:16.733986	2026-04-02 17:57:16.733986
2	COT-2026-002	2	3	XYZ-5678	2021	\N	Cambio de aceite y frenos	Borrador	2	1290.00	2026-04-02 17:57:16.733986	2026-04-02 17:57:16.733986
4	COT-20260402-88472	1	6	\N	\N	\N	\N	Aprobada	1	350.00	2026-04-02 18:36:28.473222	2026-04-02 18:38:45.804
3	COT-2026-003	3	2	QRS-9012	2023	\N	Alineación y diagnóstico	Borrador	2	0.00	2026-04-02 17:57:16.733986	2026-04-06 22:57:44.745
\.


--
-- Data for Name: service_details; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.service_details (id, service_id, model_id, category_id, base_price, estimated_hours, is_active, created_at, updated_at) FROM stdin;
1	1	1	1	450.00	0.50	t	2026-04-02 17:56:56.870151	2026-04-02 17:56:56.870151
2	1	2	2	480.00	0.50	t	2026-04-02 17:56:56.870151	2026-04-02 17:56:56.870151
3	1	3	1	440.00	0.50	t	2026-04-02 17:56:56.870151	2026-04-02 17:56:56.870151
4	2	1	1	850.00	1.50	t	2026-04-02 17:56:56.870151	2026-04-02 17:56:56.870151
5	2	2	2	950.00	2.00	t	2026-04-02 17:56:56.870151	2026-04-02 17:56:56.870151
6	3	1	1	600.00	1.00	t	2026-04-02 17:56:56.870151	2026-04-02 17:56:56.870151
7	3	3	1	600.00	1.00	t	2026-04-02 17:56:56.870151	2026-04-02 17:56:56.870151
8	4	1	1	1200.00	2.00	t	2026-04-02 17:56:56.870151	2026-04-02 17:56:56.870151
9	5	6	1	350.00	0.75	t	2026-04-02 17:56:56.870151	2026-04-02 17:56:56.870151
\.


--
-- Data for Name: services_master; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.services_master (id, code, name, description, is_active, created_at, updated_at) FROM stdin;
1	SRV001	Cambio de Aceite y Filtro	Cambio completo de aceite de motor y filtro de aceite	t	2026-04-02 17:56:30.211413	2026-04-02 17:56:30.211413
2	SRV002	Revisión de Frenos	Inspección y ajuste del sistema de frenos	t	2026-04-02 17:56:30.211413	2026-04-02 17:56:30.211413
3	SRV003	Alineación y Balanceo	Alineación de dirección y balanceo de ruedas	t	2026-04-02 17:56:30.211413	2026-04-02 17:56:30.211413
4	SRV004	Servicio de Transmisión	Cambio de aceite de transmisión automática	t	2026-04-02 17:56:30.211413	2026-04-02 17:56:30.211413
5	SRV005	Diagnóstico Electrónico	Diagnóstico computarizado del sistema eléctrico	t	2026-04-02 17:56:30.211413	2026-04-02 17:56:30.211413
\.


--
-- Data for Name: session; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.session (sid, sess, expire) FROM stdin;
6hSEt2icuSgDO361qrcu5Gf3wJ0PO57T	{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T07:12:30.038Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}	2026-04-07 07:12:31
Iq5nuTnrJSXLnRD8i2OdT9UZ2tppzbjv	{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T07:15:25.730Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}	2026-04-07 07:15:26
SXd2gFcc3ulc989Mk12mPLYOCjAEvBZ0	{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T07:18:40.505Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}	2026-04-07 07:18:41
LAEPRG6hqdKCShVJUqP7hukxOu58Des7	{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T07:19:09.982Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}	2026-04-07 07:19:11
n1hAX3BYx1uKq_f-9DraoNIDiR7mSGHu	{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-28T08:12:16.156Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}	2026-04-28 08:13:40
IRKE3OcY-JNKRkiV91_T2RgDMH7y0Hdb	{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T08:08:36.217Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}	2026-04-07 08:33:44
nAcpfn4If2_4aent6xz0UZrXrhgLGu19	{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T07:27:13.093Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}	2026-04-07 07:27:14
JAjLWPk8wY1mFTOC6X6IN34xU66rcYhr	{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T07:55:23.213Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}	2026-04-07 07:55:24
k7dVn01Y8LQqS63z1IJPPond06Ont7A5	{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T07:51:09.748Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}	2026-04-07 07:51:10
\.


--
-- Data for Name: vehicle_brands; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vehicle_brands (id, name, is_active, created_at) FROM stdin;
1	Toyota	t	2026-04-02 17:55:58.21988
2	Volkswagen	t	2026-04-02 17:55:58.21988
3	Chevrolet	t	2026-04-02 17:55:58.21988
4	Honda	t	2026-04-02 17:55:58.21988
5	Ford	t	2026-04-02 17:55:58.21988
\.


--
-- Data for Name: vehicle_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vehicle_categories (id, name, description, is_active, created_at) FROM stdin;
1	Sedán	Automóvil de 4 puertas	t	2026-04-02 17:56:02.073298
2	SUV	Vehículo utilitario deportivo	t	2026-04-02 17:56:02.073298
3	Camioneta	Pickup o van de carga	t	2026-04-02 17:56:02.073298
\.


--
-- Data for Name: vehicle_models; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vehicle_models (id, name, brand_id, category_id, year, is_active, created_at) FROM stdin;
1	Corolla	1	1	2022	t	2026-04-02 17:56:26.358066
2	RAV4	1	2	2023	t	2026-04-02 17:56:26.358066
3	Jetta	2	1	2021	t	2026-04-02 17:56:26.358066
4	Tiguan	2	2	2022	t	2026-04-02 17:56:26.358066
5	Silverado	3	3	2023	t	2026-04-02 17:56:26.358066
6	Civic	4	1	2022	t	2026-04-02 17:56:26.358066
\.


--
-- Data for Name: work_order_item_mechanics; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.work_order_item_mechanics (work_order_item_id, mechanic_id, assigned_at) FROM stdin;
3	5	2026-04-02 18:38:52.710874
1	20	2026-04-07 00:32:22.92417
2	22	2026-04-07 00:32:28.404911
\.


--
-- Data for Name: work_order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.work_order_items (id, work_order_id, service_id, description, unit_price, quantity, subtotal, is_completed, completed_at, created_at) FROM stdin;
1	1	1	Cambio de Aceite y Filtro - Toyota Corolla 2022	450.00	1	450.00	t	2026-04-02 17:58:29.099046	2026-04-02 17:58:07.600641
3	2	1	Cambio de aceite sintético	350.00	1	350.00	t	2026-04-02 18:38:52.764	2026-04-02 18:38:45.799334
2	1	2	Revisión de Frenos - Toyota Corolla 2022	850.00	1	850.00	t	2026-04-07 00:25:47.505	2026-04-02 17:58:07.600641
\.


--
-- Data for Name: work_order_services_completed; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.work_order_services_completed (id, work_order_item_id, completed_by_id, completed_at, notes) FROM stdin;
1	2	1	2026-04-07 00:25:47.505	\N
\.


--
-- Data for Name: work_orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.work_orders (id, order_number, quote_id, customer_id, vehicle_model_id, vehicle_plate, vehicle_year, vehicle_vin, status, notes, total_amount, created_by_id, closed_by_id, closed_at, created_at, updated_at) FROM stdin;
2	OT-20260402-25748	4	1	6	\N	\N	\N	Cerrada	\N	350.00	1	1	2026-04-02 18:38:52.816	2026-04-02 18:38:45.749467	2026-04-02 18:38:52.816
1	OT-2026-001	1	1	1	ABC-1234	2022	\N	En Proceso	Cliente solicita revisión completa	1300.00	2	\N	\N	2026-04-02 17:57:49.415541	2026-04-07 00:32:28.407
\.


--
-- Name: customers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.customers_id_seq', 3, true);


--
-- Name: employee_classifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employee_classifications_id_seq', 11, true);


--
-- Name: employees_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employees_id_seq', 22, true);


--
-- Name: quote_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.quote_items_id_seq', 6, true);


--
-- Name: quotes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.quotes_id_seq', 4, true);


--
-- Name: service_details_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.service_details_id_seq', 9, true);


--
-- Name: services_master_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.services_master_id_seq', 5, true);


--
-- Name: vehicle_brands_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.vehicle_brands_id_seq', 5, true);


--
-- Name: vehicle_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.vehicle_categories_id_seq', 3, true);


--
-- Name: vehicle_models_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.vehicle_models_id_seq', 6, true);


--
-- Name: work_order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.work_order_items_id_seq', 3, true);


--
-- Name: work_order_services_completed_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.work_order_services_completed_id_seq', 1, true);


--
-- Name: work_orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.work_orders_id_seq', 2, true);


--
-- Name: customers customers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_pkey PRIMARY KEY (id);


--
-- Name: employee_classifications employee_classifications_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_classifications
    ADD CONSTRAINT employee_classifications_name_key UNIQUE (name);


--
-- Name: employee_classifications employee_classifications_name_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_classifications
    ADD CONSTRAINT employee_classifications_name_unique UNIQUE (name);


--
-- Name: employee_classifications employee_classifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_classifications
    ADD CONSTRAINT employee_classifications_pkey PRIMARY KEY (id);


--
-- Name: employees employees_employee_number_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_employee_number_unique UNIQUE (employee_number);


--
-- Name: employees employees_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_pkey PRIMARY KEY (id);


--
-- Name: quote_items quote_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_items
    ADD CONSTRAINT quote_items_pkey PRIMARY KEY (id);


--
-- Name: quotes quotes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_pkey PRIMARY KEY (id);


--
-- Name: quotes quotes_quote_number_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_quote_number_unique UNIQUE (quote_number);


--
-- Name: service_details service_details_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.service_details
    ADD CONSTRAINT service_details_pkey PRIMARY KEY (id);


--
-- Name: services_master services_master_code_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.services_master
    ADD CONSTRAINT services_master_code_unique UNIQUE (code);


--
-- Name: services_master services_master_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.services_master
    ADD CONSTRAINT services_master_pkey PRIMARY KEY (id);


--
-- Name: session session_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.session
    ADD CONSTRAINT session_pkey PRIMARY KEY (sid);


--
-- Name: vehicle_brands vehicle_brands_name_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehicle_brands
    ADD CONSTRAINT vehicle_brands_name_unique UNIQUE (name);


--
-- Name: vehicle_brands vehicle_brands_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehicle_brands
    ADD CONSTRAINT vehicle_brands_pkey PRIMARY KEY (id);


--
-- Name: vehicle_categories vehicle_categories_name_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehicle_categories
    ADD CONSTRAINT vehicle_categories_name_unique UNIQUE (name);


--
-- Name: vehicle_categories vehicle_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehicle_categories
    ADD CONSTRAINT vehicle_categories_pkey PRIMARY KEY (id);


--
-- Name: vehicle_models vehicle_models_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehicle_models
    ADD CONSTRAINT vehicle_models_pkey PRIMARY KEY (id);


--
-- Name: work_order_item_mechanics work_order_item_mechanics_work_order_item_id_mechanic_id_pk; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_order_item_mechanics
    ADD CONSTRAINT work_order_item_mechanics_work_order_item_id_mechanic_id_pk PRIMARY KEY (work_order_item_id, mechanic_id);


--
-- Name: work_order_items work_order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_order_items
    ADD CONSTRAINT work_order_items_pkey PRIMARY KEY (id);


--
-- Name: work_order_services_completed work_order_services_completed_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_order_services_completed
    ADD CONSTRAINT work_order_services_completed_pkey PRIMARY KEY (id);


--
-- Name: work_orders work_orders_order_number_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_orders
    ADD CONSTRAINT work_orders_order_number_unique UNIQUE (order_number);


--
-- Name: work_orders work_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_orders
    ADD CONSTRAINT work_orders_pkey PRIMARY KEY (id);


--
-- Name: IDX_session_expire; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_session_expire" ON public.session USING btree (expire);


--
-- Name: quote_items quote_items_quote_id_quotes_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_items
    ADD CONSTRAINT quote_items_quote_id_quotes_id_fk FOREIGN KEY (quote_id) REFERENCES public.quotes(id) ON DELETE CASCADE;


--
-- Name: quote_items quote_items_service_detail_id_service_details_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_items
    ADD CONSTRAINT quote_items_service_detail_id_service_details_id_fk FOREIGN KEY (service_detail_id) REFERENCES public.service_details(id);


--
-- Name: quote_items quote_items_service_id_services_master_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_items
    ADD CONSTRAINT quote_items_service_id_services_master_id_fk FOREIGN KEY (service_id) REFERENCES public.services_master(id);


--
-- Name: quotes quotes_created_by_id_employees_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_created_by_id_employees_id_fk FOREIGN KEY (created_by_id) REFERENCES public.employees(id);


--
-- Name: quotes quotes_customer_id_customers_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_customer_id_customers_id_fk FOREIGN KEY (customer_id) REFERENCES public.customers(id);


--
-- Name: quotes quotes_vehicle_model_id_vehicle_models_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_vehicle_model_id_vehicle_models_id_fk FOREIGN KEY (vehicle_model_id) REFERENCES public.vehicle_models(id);


--
-- Name: service_details service_details_category_id_vehicle_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.service_details
    ADD CONSTRAINT service_details_category_id_vehicle_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.vehicle_categories(id);


--
-- Name: service_details service_details_model_id_vehicle_models_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.service_details
    ADD CONSTRAINT service_details_model_id_vehicle_models_id_fk FOREIGN KEY (model_id) REFERENCES public.vehicle_models(id);


--
-- Name: service_details service_details_service_id_services_master_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.service_details
    ADD CONSTRAINT service_details_service_id_services_master_id_fk FOREIGN KEY (service_id) REFERENCES public.services_master(id);


--
-- Name: vehicle_models vehicle_models_brand_id_vehicle_brands_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehicle_models
    ADD CONSTRAINT vehicle_models_brand_id_vehicle_brands_id_fk FOREIGN KEY (brand_id) REFERENCES public.vehicle_brands(id);


--
-- Name: vehicle_models vehicle_models_category_id_vehicle_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehicle_models
    ADD CONSTRAINT vehicle_models_category_id_vehicle_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.vehicle_categories(id);


--
-- Name: work_order_item_mechanics work_order_item_mechanics_mechanic_id_employees_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_order_item_mechanics
    ADD CONSTRAINT work_order_item_mechanics_mechanic_id_employees_id_fk FOREIGN KEY (mechanic_id) REFERENCES public.employees(id);


--
-- Name: work_order_item_mechanics work_order_item_mechanics_work_order_item_id_work_order_items_i; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_order_item_mechanics
    ADD CONSTRAINT work_order_item_mechanics_work_order_item_id_work_order_items_i FOREIGN KEY (work_order_item_id) REFERENCES public.work_order_items(id) ON DELETE CASCADE;


--
-- Name: work_order_items work_order_items_service_id_services_master_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_order_items
    ADD CONSTRAINT work_order_items_service_id_services_master_id_fk FOREIGN KEY (service_id) REFERENCES public.services_master(id);


--
-- Name: work_order_items work_order_items_work_order_id_work_orders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_order_items
    ADD CONSTRAINT work_order_items_work_order_id_work_orders_id_fk FOREIGN KEY (work_order_id) REFERENCES public.work_orders(id) ON DELETE CASCADE;


--
-- Name: work_order_services_completed work_order_services_completed_completed_by_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_order_services_completed
    ADD CONSTRAINT work_order_services_completed_completed_by_id_fkey FOREIGN KEY (completed_by_id) REFERENCES public.employees(id);


--
-- Name: work_order_services_completed work_order_services_completed_work_order_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_order_services_completed
    ADD CONSTRAINT work_order_services_completed_work_order_item_id_fkey FOREIGN KEY (work_order_item_id) REFERENCES public.work_order_items(id) ON DELETE CASCADE;


--
-- Name: work_orders work_orders_closed_by_id_employees_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_orders
    ADD CONSTRAINT work_orders_closed_by_id_employees_id_fk FOREIGN KEY (closed_by_id) REFERENCES public.employees(id);


--
-- Name: work_orders work_orders_created_by_id_employees_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_orders
    ADD CONSTRAINT work_orders_created_by_id_employees_id_fk FOREIGN KEY (created_by_id) REFERENCES public.employees(id);


--
-- Name: work_orders work_orders_customer_id_customers_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_orders
    ADD CONSTRAINT work_orders_customer_id_customers_id_fk FOREIGN KEY (customer_id) REFERENCES public.customers(id);


--
-- Name: work_orders work_orders_quote_id_quotes_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_orders
    ADD CONSTRAINT work_orders_quote_id_quotes_id_fk FOREIGN KEY (quote_id) REFERENCES public.quotes(id);


--
-- Name: work_orders work_orders_vehicle_model_id_vehicle_models_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_orders
    ADD CONSTRAINT work_orders_vehicle_model_id_vehicle_models_id_fk FOREIGN KEY (vehicle_model_id) REFERENCES public.vehicle_models(id);


--
-- PostgreSQL database dump complete
--

\unrestrict 5xfPgN9m545cQdXbEx5QXhccY053o5cmbAx3VRqFClewm2fhm9Us4daQVPg57Hj

