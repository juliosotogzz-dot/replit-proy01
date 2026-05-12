--
-- PostgreSQL database dump
--

\restrict 1xYCLwl5IhIS2FsbOOq41oraphMqXeuaQ1a53qg0DFZfzowluIhB6SPrPpdxEkd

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
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.customers (id, first_name, last_name, email, phone, address, is_active, created_at, updated_at) VALUES (1, 'Ana', 'García', 'ana.garcia@gmail.com', '555-1001', 'Av. Insurgentes 450, CDMX', true, '2026-04-02 17:55:54.248622', '2026-04-02 17:55:54.248622');
INSERT INTO public.customers (id, first_name, last_name, email, phone, address, is_active, created_at, updated_at) VALUES (2, 'Pedro', 'López', 'pedro.lopez@outlook.com', '555-1002', 'Calle Reforma 123, Guadalajara', true, '2026-04-02 17:55:54.248622', '2026-04-02 17:55:54.248622');
INSERT INTO public.customers (id, first_name, last_name, email, phone, address, is_active, created_at, updated_at) VALUES (3, 'Sofía', 'Martínez', 'sofia.martinez@yahoo.com', '555-1003', 'Blvd. Juárez 78, Monterrey', true, '2026-04-02 17:55:54.248622', '2026-04-02 17:55:54.248622');


--
-- Data for Name: employee_classifications; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.employee_classifications (id, name, description, created_at) VALUES (1, 'Recepcionista', 'Personal de recepción y atención al cliente', '2026-04-02 18:45:27.619995');
INSERT INTO public.employee_classifications (id, name, description, created_at) VALUES (4, 'Administrador', 'Administración del sistema y gestión general', '2026-04-02 18:45:27.619995');
INSERT INTO public.employee_classifications (id, name, description, created_at) VALUES (5, 'Prueba', 'Clasificacion test', '2026-04-02 19:20:54.812753');
INSERT INTO public.employee_classifications (id, name, description, created_at) VALUES (7, 'Ayudante', 'Ayudante General', '2026-04-02 20:24:35.686605');
INSERT INTO public.employee_classifications (id, name, description, created_at) VALUES (9, 'Electrico', 'Electrico', '2026-04-06 23:22:08.389934');
INSERT INTO public.employee_classifications (id, name, description, created_at) VALUES (10, 'Carrocero', 'Carrocero automotriz', '2026-04-06 23:28:50.125268');
INSERT INTO public.employee_classifications (id, name, description, created_at) VALUES (11, 'Mecánico', 'Mecánico General', '2026-04-07 00:28:21.720185');


--
-- Data for Name: employees; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.employees (id, employee_number, first_name, last_name, classification, email, phone, is_active, created_at, updated_at) VALUES (1, 'EMP001', 'Carlos', 'Mendoza', 'Administrador', 'carlos.mendoza@autodinamic.mx', '555-0101', true, '2026-04-02 17:55:40.969802', '2026-04-02 17:55:40.969802');
INSERT INTO public.employees (id, employee_number, first_name, last_name, classification, email, phone, is_active, created_at, updated_at) VALUES (2, 'EMP002', 'Laura', 'Torres', 'Recepcionista', 'laura.torres@autodinamic.mx', '555-0102', true, '2026-04-02 17:55:40.969802', '2026-04-02 17:55:40.969802');
INSERT INTO public.employees (id, employee_number, first_name, last_name, classification, email, phone, is_active, created_at, updated_at) VALUES (3, 'EMP003', 'Roberto', 'Díaz', 'Supervisor', 'roberto.diaz@autodinamic.mx', '555-0103', true, '2026-04-02 17:55:40.969802', '2026-04-02 17:55:40.969802');
INSERT INTO public.employees (id, employee_number, first_name, last_name, classification, email, phone, is_active, created_at, updated_at) VALUES (10, 'ADM001', 'Carlos ', 'Roman', 'Recepcionista', NULL, NULL, true, '2026-04-06 23:09:19.313435', '2026-04-06 23:09:19.313435');
INSERT INTO public.employees (id, employee_number, first_name, last_name, classification, email, phone, is_active, created_at, updated_at) VALUES (20, 'MCN001', 'Leo', 'Tuercas', 'Mecánico', NULL, NULL, true, '2026-04-07 00:28:45.603412', '2026-04-07 00:28:45.603412');
INSERT INTO public.employees (id, employee_number, first_name, last_name, classification, email, phone, is_active, created_at, updated_at) VALUES (5, 'EMP005', 'Javier', 'Chavelo', 'Mecánico', 'javier.reyes@autodinamic.mx', '555-0105', false, '2026-04-02 17:55:40.969802', '2026-04-07 00:30:34.229');
INSERT INTO public.employees (id, employee_number, first_name, last_name, classification, email, phone, is_active, created_at, updated_at) VALUES (22, 'MCN002', 'Ross', 'Zamba', 'Mecánico', NULL, NULL, true, '2026-04-07 00:32:05.313146', '2026-04-07 00:32:05.313146');


--
-- Data for Name: vehicle_brands; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.vehicle_brands (id, name, is_active, created_at) VALUES (1, 'Toyota', true, '2026-04-02 17:55:58.21988');
INSERT INTO public.vehicle_brands (id, name, is_active, created_at) VALUES (2, 'Volkswagen', true, '2026-04-02 17:55:58.21988');
INSERT INTO public.vehicle_brands (id, name, is_active, created_at) VALUES (3, 'Chevrolet', true, '2026-04-02 17:55:58.21988');
INSERT INTO public.vehicle_brands (id, name, is_active, created_at) VALUES (4, 'Honda', true, '2026-04-02 17:55:58.21988');
INSERT INTO public.vehicle_brands (id, name, is_active, created_at) VALUES (5, 'Ford', true, '2026-04-02 17:55:58.21988');


--
-- Data for Name: vehicle_categories; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.vehicle_categories (id, name, description, is_active, created_at) VALUES (1, 'Sedán', 'Automóvil de 4 puertas', true, '2026-04-02 17:56:02.073298');
INSERT INTO public.vehicle_categories (id, name, description, is_active, created_at) VALUES (2, 'SUV', 'Vehículo utilitario deportivo', true, '2026-04-02 17:56:02.073298');
INSERT INTO public.vehicle_categories (id, name, description, is_active, created_at) VALUES (3, 'Camioneta', 'Pickup o van de carga', true, '2026-04-02 17:56:02.073298');


--
-- Data for Name: vehicle_models; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.vehicle_models (id, name, brand_id, category_id, year, is_active, created_at) VALUES (1, 'Corolla', 1, 1, 2022, true, '2026-04-02 17:56:26.358066');
INSERT INTO public.vehicle_models (id, name, brand_id, category_id, year, is_active, created_at) VALUES (2, 'RAV4', 1, 2, 2023, true, '2026-04-02 17:56:26.358066');
INSERT INTO public.vehicle_models (id, name, brand_id, category_id, year, is_active, created_at) VALUES (3, 'Jetta', 2, 1, 2021, true, '2026-04-02 17:56:26.358066');
INSERT INTO public.vehicle_models (id, name, brand_id, category_id, year, is_active, created_at) VALUES (4, 'Tiguan', 2, 2, 2022, true, '2026-04-02 17:56:26.358066');
INSERT INTO public.vehicle_models (id, name, brand_id, category_id, year, is_active, created_at) VALUES (5, 'Silverado', 3, 3, 2023, true, '2026-04-02 17:56:26.358066');
INSERT INTO public.vehicle_models (id, name, brand_id, category_id, year, is_active, created_at) VALUES (6, 'Civic', 4, 1, 2022, true, '2026-04-02 17:56:26.358066');


--
-- Data for Name: quotes; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.quotes (id, quote_number, customer_id, vehicle_model_id, vehicle_plate, vehicle_year, vehicle_vin, notes, status, created_by_id, total_amount, created_at, updated_at) VALUES (1, 'COT-2026-001', 1, 1, 'ABC-1234', 2022, NULL, 'Cliente solicita revisión completa', 'Aprobada', 2, 1300.00, '2026-04-02 17:57:16.733986', '2026-04-02 17:57:16.733986');
INSERT INTO public.quotes (id, quote_number, customer_id, vehicle_model_id, vehicle_plate, vehicle_year, vehicle_vin, notes, status, created_by_id, total_amount, created_at, updated_at) VALUES (2, 'COT-2026-002', 2, 3, 'XYZ-5678', 2021, NULL, 'Cambio de aceite y frenos', 'Borrador', 2, 1290.00, '2026-04-02 17:57:16.733986', '2026-04-02 17:57:16.733986');
INSERT INTO public.quotes (id, quote_number, customer_id, vehicle_model_id, vehicle_plate, vehicle_year, vehicle_vin, notes, status, created_by_id, total_amount, created_at, updated_at) VALUES (4, 'COT-20260402-88472', 1, 6, NULL, NULL, NULL, NULL, 'Aprobada', 1, 350.00, '2026-04-02 18:36:28.473222', '2026-04-02 18:38:45.804');
INSERT INTO public.quotes (id, quote_number, customer_id, vehicle_model_id, vehicle_plate, vehicle_year, vehicle_vin, notes, status, created_by_id, total_amount, created_at, updated_at) VALUES (3, 'COT-2026-003', 3, 2, 'QRS-9012', 2023, NULL, 'Alineación y diagnóstico', 'Borrador', 2, 0.00, '2026-04-02 17:57:16.733986', '2026-04-06 22:57:44.745');


--
-- Data for Name: services_master; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.services_master (id, code, name, description, is_active, created_at, updated_at) VALUES (1, 'SRV001', 'Cambio de Aceite y Filtro', 'Cambio completo de aceite de motor y filtro de aceite', true, '2026-04-02 17:56:30.211413', '2026-04-02 17:56:30.211413');
INSERT INTO public.services_master (id, code, name, description, is_active, created_at, updated_at) VALUES (2, 'SRV002', 'Revisión de Frenos', 'Inspección y ajuste del sistema de frenos', true, '2026-04-02 17:56:30.211413', '2026-04-02 17:56:30.211413');
INSERT INTO public.services_master (id, code, name, description, is_active, created_at, updated_at) VALUES (3, 'SRV003', 'Alineación y Balanceo', 'Alineación de dirección y balanceo de ruedas', true, '2026-04-02 17:56:30.211413', '2026-04-02 17:56:30.211413');
INSERT INTO public.services_master (id, code, name, description, is_active, created_at, updated_at) VALUES (4, 'SRV004', 'Servicio de Transmisión', 'Cambio de aceite de transmisión automática', true, '2026-04-02 17:56:30.211413', '2026-04-02 17:56:30.211413');
INSERT INTO public.services_master (id, code, name, description, is_active, created_at, updated_at) VALUES (5, 'SRV005', 'Diagnóstico Electrónico', 'Diagnóstico computarizado del sistema eléctrico', true, '2026-04-02 17:56:30.211413', '2026-04-02 17:56:30.211413');


--
-- Data for Name: service_details; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.service_details (id, service_id, model_id, category_id, base_price, estimated_hours, is_active, created_at, updated_at) VALUES (1, 1, 1, 1, 450.00, 0.50, true, '2026-04-02 17:56:56.870151', '2026-04-02 17:56:56.870151');
INSERT INTO public.service_details (id, service_id, model_id, category_id, base_price, estimated_hours, is_active, created_at, updated_at) VALUES (2, 1, 2, 2, 480.00, 0.50, true, '2026-04-02 17:56:56.870151', '2026-04-02 17:56:56.870151');
INSERT INTO public.service_details (id, service_id, model_id, category_id, base_price, estimated_hours, is_active, created_at, updated_at) VALUES (3, 1, 3, 1, 440.00, 0.50, true, '2026-04-02 17:56:56.870151', '2026-04-02 17:56:56.870151');
INSERT INTO public.service_details (id, service_id, model_id, category_id, base_price, estimated_hours, is_active, created_at, updated_at) VALUES (4, 2, 1, 1, 850.00, 1.50, true, '2026-04-02 17:56:56.870151', '2026-04-02 17:56:56.870151');
INSERT INTO public.service_details (id, service_id, model_id, category_id, base_price, estimated_hours, is_active, created_at, updated_at) VALUES (5, 2, 2, 2, 950.00, 2.00, true, '2026-04-02 17:56:56.870151', '2026-04-02 17:56:56.870151');
INSERT INTO public.service_details (id, service_id, model_id, category_id, base_price, estimated_hours, is_active, created_at, updated_at) VALUES (6, 3, 1, 1, 600.00, 1.00, true, '2026-04-02 17:56:56.870151', '2026-04-02 17:56:56.870151');
INSERT INTO public.service_details (id, service_id, model_id, category_id, base_price, estimated_hours, is_active, created_at, updated_at) VALUES (7, 3, 3, 1, 600.00, 1.00, true, '2026-04-02 17:56:56.870151', '2026-04-02 17:56:56.870151');
INSERT INTO public.service_details (id, service_id, model_id, category_id, base_price, estimated_hours, is_active, created_at, updated_at) VALUES (8, 4, 1, 1, 1200.00, 2.00, true, '2026-04-02 17:56:56.870151', '2026-04-02 17:56:56.870151');
INSERT INTO public.service_details (id, service_id, model_id, category_id, base_price, estimated_hours, is_active, created_at, updated_at) VALUES (9, 5, 6, 1, 350.00, 0.75, true, '2026-04-02 17:56:56.870151', '2026-04-02 17:56:56.870151');


--
-- Data for Name: quote_items; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.quote_items (id, quote_id, service_id, service_detail_id, description, unit_price, quantity, subtotal, created_at) VALUES (1, 1, 1, 1, 'Cambio de Aceite y Filtro - Toyota Corolla 2022', 450.00, 1, 450.00, '2026-04-02 17:57:34.737775');
INSERT INTO public.quote_items (id, quote_id, service_id, service_detail_id, description, unit_price, quantity, subtotal, created_at) VALUES (2, 1, 2, 4, 'Revisión de Frenos - Toyota Corolla 2022', 850.00, 1, 850.00, '2026-04-02 17:57:34.737775');
INSERT INTO public.quote_items (id, quote_id, service_id, service_detail_id, description, unit_price, quantity, subtotal, created_at) VALUES (3, 2, 1, 3, 'Cambio de Aceite y Filtro - VW Jetta 2021', 440.00, 1, 440.00, '2026-04-02 17:57:34.737775');
INSERT INTO public.quote_items (id, quote_id, service_id, service_detail_id, description, unit_price, quantity, subtotal, created_at) VALUES (4, 2, 2, 5, 'Revisión de Frenos - VW Jetta 2021', 850.00, 1, 850.00, '2026-04-02 17:57:34.737775');
INSERT INTO public.quote_items (id, quote_id, service_id, service_detail_id, description, unit_price, quantity, subtotal, created_at) VALUES (5, 4, 1, NULL, 'Cambio de aceite sintético', 350.00, 1, 350.00, '2026-04-02 18:38:39.558793');


--
-- Data for Name: session; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.session (sid, sess, expire) VALUES ('6hSEt2icuSgDO361qrcu5Gf3wJ0PO57T', '{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T07:12:30.038Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}', '2026-04-07 07:12:31');
INSERT INTO public.session (sid, sess, expire) VALUES ('Iq5nuTnrJSXLnRD8i2OdT9UZ2tppzbjv', '{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T07:15:25.730Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}', '2026-04-07 07:15:26');
INSERT INTO public.session (sid, sess, expire) VALUES ('SXd2gFcc3ulc989Mk12mPLYOCjAEvBZ0', '{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T07:18:40.505Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}', '2026-04-07 07:18:41');
INSERT INTO public.session (sid, sess, expire) VALUES ('LAEPRG6hqdKCShVJUqP7hukxOu58Des7', '{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T07:19:09.982Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}', '2026-04-07 07:19:11');
INSERT INTO public.session (sid, sess, expire) VALUES ('n1hAX3BYx1uKq_f-9DraoNIDiR7mSGHu', '{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-28T08:12:16.156Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}', '2026-04-28 08:13:40');
INSERT INTO public.session (sid, sess, expire) VALUES ('IRKE3OcY-JNKRkiV91_T2RgDMH7y0Hdb', '{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T08:08:36.217Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}', '2026-04-07 08:33:44');
INSERT INTO public.session (sid, sess, expire) VALUES ('nAcpfn4If2_4aent6xz0UZrXrhgLGu19', '{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T07:27:13.093Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}', '2026-04-07 07:27:14');
INSERT INTO public.session (sid, sess, expire) VALUES ('JAjLWPk8wY1mFTOC6X6IN34xU66rcYhr', '{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T07:55:23.213Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}', '2026-04-07 07:55:24');
INSERT INTO public.session (sid, sess, expire) VALUES ('k7dVn01Y8LQqS63z1IJPPond06Ont7A5', '{"cookie":{"originalMaxAge":28800000,"expires":"2026-04-07T07:51:09.748Z","httpOnly":true,"path":"/","sameSite":"lax"},"employeeId":1,"classification":"Administrador"}', '2026-04-07 07:51:10');


--
-- Data for Name: work_orders; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.work_orders (id, order_number, quote_id, customer_id, vehicle_model_id, vehicle_plate, vehicle_year, vehicle_vin, status, notes, total_amount, created_by_id, closed_by_id, closed_at, created_at, updated_at) VALUES (2, 'OT-20260402-25748', 4, 1, 6, NULL, NULL, NULL, 'Cerrada', NULL, 350.00, 1, 1, '2026-04-02 18:38:52.816', '2026-04-02 18:38:45.749467', '2026-04-02 18:38:52.816');
INSERT INTO public.work_orders (id, order_number, quote_id, customer_id, vehicle_model_id, vehicle_plate, vehicle_year, vehicle_vin, status, notes, total_amount, created_by_id, closed_by_id, closed_at, created_at, updated_at) VALUES (1, 'OT-2026-001', 1, 1, 1, 'ABC-1234', 2022, NULL, 'En Proceso', 'Cliente solicita revisión completa', 1300.00, 2, NULL, NULL, '2026-04-02 17:57:49.415541', '2026-04-07 00:32:28.407');


--
-- Data for Name: work_order_items; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.work_order_items (id, work_order_id, service_id, description, unit_price, quantity, subtotal, is_completed, completed_at, created_at) VALUES (1, 1, 1, 'Cambio de Aceite y Filtro - Toyota Corolla 2022', 450.00, 1, 450.00, true, '2026-04-02 17:58:29.099046', '2026-04-02 17:58:07.600641');
INSERT INTO public.work_order_items (id, work_order_id, service_id, description, unit_price, quantity, subtotal, is_completed, completed_at, created_at) VALUES (3, 2, 1, 'Cambio de aceite sintético', 350.00, 1, 350.00, true, '2026-04-02 18:38:52.764', '2026-04-02 18:38:45.799334');
INSERT INTO public.work_order_items (id, work_order_id, service_id, description, unit_price, quantity, subtotal, is_completed, completed_at, created_at) VALUES (2, 1, 2, 'Revisión de Frenos - Toyota Corolla 2022', 850.00, 1, 850.00, true, '2026-04-07 00:25:47.505', '2026-04-02 17:58:07.600641');


--
-- Data for Name: work_order_item_mechanics; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.work_order_item_mechanics (work_order_item_id, mechanic_id, assigned_at) VALUES (3, 5, '2026-04-02 18:38:52.710874');
INSERT INTO public.work_order_item_mechanics (work_order_item_id, mechanic_id, assigned_at) VALUES (1, 20, '2026-04-07 00:32:22.92417');
INSERT INTO public.work_order_item_mechanics (work_order_item_id, mechanic_id, assigned_at) VALUES (2, 22, '2026-04-07 00:32:28.404911');


--
-- Data for Name: work_order_services_completed; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.work_order_services_completed (id, work_order_item_id, completed_by_id, completed_at, notes) VALUES (1, 2, 1, '2026-04-07 00:25:47.505', NULL);


--
-- Name: customers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.customers_id_seq', 3, true);


--
-- Name: employee_classifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.employee_classifications_id_seq', 11, true);


--
-- Name: employees_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.employees_id_seq', 22, true);


--
-- Name: quote_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.quote_items_id_seq', 6, true);


--
-- Name: quotes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.quotes_id_seq', 4, true);


--
-- Name: service_details_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.service_details_id_seq', 9, true);


--
-- Name: services_master_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.services_master_id_seq', 5, true);


--
-- Name: vehicle_brands_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.vehicle_brands_id_seq', 5, true);


--
-- Name: vehicle_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.vehicle_categories_id_seq', 3, true);


--
-- Name: vehicle_models_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.vehicle_models_id_seq', 6, true);


--
-- Name: work_order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.work_order_items_id_seq', 3, true);


--
-- Name: work_order_services_completed_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.work_order_services_completed_id_seq', 1, true);


--
-- Name: work_orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.work_orders_id_seq', 2, true);


--
-- PostgreSQL database dump complete
--

\unrestrict 1xYCLwl5IhIS2FsbOOq41oraphMqXeuaQ1a53qg0DFZfzowluIhB6SPrPpdxEkd

