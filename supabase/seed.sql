insert into public.companies (name, slug, type, website, description, city, state, country, email, verification_status, seller_type, years_in_business, rating_average, rating_count) values
('Summit Flight Operations','summit-flight-operations','operator','https://summitflight.example.com','Private fleet procurement team.','Denver','CO','USA','buyer@aerotrace.com','pending','Aircraft operator',7,4.70,12),
('Desert Jet Parts & Salvage','desert-jet-parts-salvage','seller','https://desertjetparts.example.com','Teardown inventory for Hawker, Learjet, and King Air platforms.','Phoenix','AZ','USA','ops@desertjetparts.example.com','verified','Stocking distributor / teardown inventory',14,4.80,96),
('Scottsdale Aviation Supply','scottsdale-aviation-supply','seller','https://scottsdaleaviation.example.com','Business aviation consumables, avionics, and rotable exchange inventory.','Scottsdale','AZ','USA','ops@scottsdaleaviation.example.com','verified','Stocking distributor',18,4.90,143),
('Atlantic BizJet Components','atlantic-bizjet-components','seller','https://atlanticbizjet.example.com','Gulfstream and Dassault components with trace paperwork.','Fort Lauderdale','FL','USA','ops@atlanticbizjet.example.com','verified','Business jet components',16,4.60,75),
('Global Rotable Exchange','global-rotable-exchange','seller','https://globalrotable.example.com','Exchange, repairable, and overhauled rotables for AOG support.','Dallas','TX','USA','ops@globalrotable.example.com','review','Rotable exchange',12,4.50,58),
('Falcon Aero Spares','falcon-aero-spares','seller','https://falconaero.example.com','Falcon legacy airframe, hydraulics, and cabin component sourcing.','Teterboro','NJ','USA','ops@falconaero.example.com','verified','Falcon specialist',10,4.70,62),
('Hawker Legacy Parts Co.','hawker-legacy-parts-co','seller','https://hawkerlegacy.example.com','Hard-to-source Hawker 700/800/900XP inventory from teardown programs.','Wichita','KS','USA','ops@hawkerlegacy.example.com','verified','Legacy aircraft teardown',21,4.80,111),
('Executive Avionics Surplus','executive-avionics-surplus','seller','https://execavionics.example.com','Certified avionics surplus, displays, controllers, and instrumentation.','Van Nuys','CA','USA','ops@execavionics.example.com','verified','Avionics surplus',11,4.70,84),
('Mesa Teardown Partners','mesa-teardown-partners','seller','https://mesateardown.example.com','Part-out programs with removal tags and trace packages.','Mesa','AZ','USA','ops@mesateardown.example.com','pending','Teardown partner',8,4.40,33);

insert into public.profiles (email, full_name, role, phone, company_id) values
('admin@aerotrace.com','AeroTrace Sourcing Desk','admin','+1 555 0100',null),
('buyer@aerotrace.com','Maya Collins','buyer','+1 555 0188',(select id from public.companies where slug = 'summit-flight-operations')),
('seller@aerotrace.com','Evan Porter','seller','+1 555 0142',(select id from public.companies where slug = 'desert-jet-parts-salvage'));

insert into public.aircraft_makes (name, slug) values
('Gulfstream','gulfstream'),('Bombardier','bombardier'),('Dassault','dassault'),('Cessna/Textron','cessna-textron'),('Hawker/Beechcraft','hawker-beechcraft'),('Embraer','embraer'),('Pilatus','pilatus'),('General Aviation','general-aviation');

insert into public.aircraft_models (make_id, name, slug, category)
select m.id, model_name, lower(regexp_replace(model_name, '[^a-zA-Z0-9]+', '-', 'g')), case when m.name = 'General Aviation' then 'General aviation' else 'Business aviation' end
from public.aircraft_makes m
cross join lateral unnest(case m.name
  when 'Gulfstream' then array['G150','G200','G280','G450','G500','G550','G600','G650','G650ER','G700']
  when 'Bombardier' then array['Challenger 300','Challenger 350','Challenger 604','Challenger 605','Challenger 650','Global 5000','Global 6000','Global 6500','Global 7500','Learjet 35','Learjet 45','Learjet 60','Learjet 75']
  when 'Dassault' then array['Falcon 50','Falcon 900','Falcon 2000','Falcon 7X','Falcon 8X']
  when 'Cessna/Textron' then array['Citation CJ1','Citation CJ2','Citation CJ3','Citation CJ4','Citation Mustang','Citation M2','Citation Excel','Citation XLS','Citation XLS+','Citation Sovereign','Citation Latitude','Citation Longitude','Citation X','Citation Encore','Citation Bravo']
  when 'Hawker/Beechcraft' then array['Hawker 400','Hawker 700','Hawker 750','Hawker 800','Hawker 800XP','Hawker 850XP','Hawker 900XP','Beechjet 400A','King Air 90','King Air 200','King Air 250','King Air 300','King Air 350','King Air 360']
  when 'Embraer' then array['Phenom 100','Phenom 300','Legacy 450','Legacy 500','Legacy 600','Legacy 650','Praetor 500','Praetor 600']
  when 'Pilatus' then array['PC-12','PC-24']
  else array['Cirrus SR20','Cirrus SR22','Piper PA-28','Piper PA-32','Piper PA-46','Cessna 172','Cessna 182','Cessna 206','Beechcraft Bonanza','Beechcraft Baron','Daher TBM 850','Daher TBM 900','Daher TBM 940','Daher TBM 960']
end) model_name;

insert into public.part_categories (name, slug)
select name, lower(regexp_replace(name, '[^a-zA-Z0-9]+', '-', 'g'))
from unnest(array[
'Airframe','Avionics','Instruments','Engines','APUs','Landing Gear','Wheels & Brakes','Hydraulics','Pneumatics','Electrical','Fuel System','Environmental Control System','Flight Controls','Interiors','Windows & Windshields','Doors & Hatches','Lighting','Oxygen System','Safety & Emergency Equipment','Propellers','Rotables','Consumables','Hardware','Tooling & Ground Support Equipment','Test Equipment','Documentation / Manuals','Other'
]) name;

insert into public.part_listings (
seller_company_id,title,slug,part_number,alternate_part_numbers,manufacturer,category_id,description,condition,availability,price,currency,rfq_only,accepts_offers,quantity,unit,core_charge,exchange_accepted,warranty,return_policy,ata_chapter,nsn,serial_number,tag_status,traceability_status,documentation_summary,origin_country,origin_location,hazmat,export_controlled,weight,dimensions,lead_time_days,aog_available,status,featured
) values
((select id from public.companies where slug='hawker-legacy-parts-co'),'Hawker 800XP heated windshield LH','hawker-800xp-heated-windshield-lh','25-8WH-003-17',array['25-8WH-003-17ALT'],'PPG Aerospace',(select id from public.part_categories where slug='windows-windshields'),'Heated windshield with seller-provided documentation package. Buyer must confirm eligibility before installation.','Overhauled','Single unit',42000,'USD',false,true,1,'each',2500,true,'6 month repair station warranty','30 day inspection period','ATA 56',null,'SN-00317-101','8130 available','Trace to aircraft/operator','FAA 8130-3, removal tag, trace to N-number','USA','Wichita, KS',false,false,'22 lb','38 x 26 x 8 in',1,true,'live',true),
((select id from public.companies where slug='atlantic-bizjet-components'),'Gulfstream G550 cabin window assembly','gulfstream-g550-cabin-window-assembly','1159SCC501-3',array['1159SCC5013'],'Gulfstream',(select id from public.part_categories where slug='windows-windshields'),'Cabin window assembly from teardown inventory with trace package.','Serviceable','In stock',18500,'USD',false,true,4,'each',null,false,'Seller 30 day warranty','Seller approval required','ATA 56',null,'SN-5013-102','Seller documents','Seller-provided trace','C of C and teardown trace package','USA','Fort Lauderdale, FL',false,false,'18 lb','30 x 22 x 6 in',2,true,'live',true),
((select id from public.companies where slug='scottsdale-aviation-supply'),'Citation XLS brake assembly','citation-xls-brake-assembly','2-1583-1',array['215831'],'Collins Aerospace',(select id from public.part_categories where slug='wheels-brakes'),'Brake assembly with dual release documentation available.','Overhauled','In stock',9200,'USD',false,true,8,'each',null,true,'6 month repair station warranty','Return subject to seller approval','ATA 32',null,'SN-1583-103','8130 available','Trace to repair station','8130 dual release available','USA','Scottsdale, AZ',false,false,'34 lb','18 x 18 x 12 in',1,true,'live',true),
((select id from public.companies where slug='desert-jet-parts-salvage'),'Learjet 60 oxygen bottle','learjet-60-oxygen-bottle','176000-77',array['17600077'],'Avox Systems',(select id from public.part_categories where slug='oxygen-system'),'Oxygen bottle with hydrostatic test certificate. Hazmat shipping may apply.','New surplus','In stock',4600,'USD',false,true,5,'each',null,false,'Seller 30 day warranty','Hazmat returns restricted','ATA 35',null,'SN-0077-104','Hydro cert available','Seller-provided trace','Hydrostatic test certificate','USA','Phoenix, AZ',true,false,'12 lb','20 x 9 x 9 in',1,true,'live',true),
((select id from public.companies where slug='executive-avionics-surplus'),'Phenom 300 MFD display unit','phenom-300-mfd-display-unit','700-00010-902',array['70000010902'],'Garmin',(select id from public.part_categories where slug='avionics'),'MFD display unit, bench test report pending admin review.','As removed','Single unit',27500,'USD',true,true,1,'each',null,false,'Seller standard terms','Repairable/as-removed sale terms','ATA 34',null,'SN-0902-105','Bench report pending','Seller-provided trace','Bench test report pending admin review','USA','Van Nuys, CA',false,true,'10 lb','14 x 12 x 5 in',2,true,'live',true);

insert into public.rfqs (buyer_user_id,buyer_company_id,part_number,title,description,aircraft_make_id,aircraft_model_id,quantity,condition_accepted,documentation_required,needed_by_date,needed_by_time,aog,location_needed,target_price,status,assigned_admin_user_id,internal_notes)
values (
(select id from public.profiles where email='buyer@aerotrace.com'),
(select id from public.companies where slug='summit-flight-operations'),
'25-8WH-003-17','Hawker 800XP heated windshield replacement','Need LH heated windshield with trace package.',
(select id from public.aircraft_makes where slug='hawker-beechcraft'),
(select id from public.aircraft_models where slug='Hawker-800XP' or slug='hawker-800xp' limit 1),
1,'Serviceable, overhauled, new surplus','FAA 8130-3 preferred, traceability required',current_date + 5,'16:00',false,'KAPA Centennial, CO',46000,'responses_received',(select id from public.profiles where email='admin@aerotrace.com'),'Prioritize trace to US-registered aircraft.'
);

insert into public.documents (company_id, listing_id, type, file_name, url, status, admin_notes, uploaded_at, reviewed_at)
values (
(select id from public.companies where slug='hawker-legacy-parts-co'),
(select id from public.part_listings where slug='hawker-800xp-heated-windshield-lh'),
'FAA 8130-3','25-8WH-003-17-8130.pdf','/mock-documents/25-8WH-003-17-8130.pdf','verified_by_admin','Document number, serial, and seller trace package reviewed for marketplace display.',now() - interval '12 days',now() - interval '10 days'
);

insert into public.notification_logs (user_id, type, recipient, subject, body, status)
values
((select id from public.profiles where email='admin@aerotrace.com'),'rfq.created','sourcing@aerotrace.com','New RFQ created: 25-8WH-003-17','Mock Resend event queued for sourcing desk.','mock_sent'),
((select id from public.profiles where email='buyer@aerotrace.com'),'quote.received','buyer@aerotrace.com','Quote received for Hawker windshield','Mock notification only. No email was sent.','mock_sent');
