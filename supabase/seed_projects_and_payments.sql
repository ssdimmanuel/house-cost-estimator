-- Seed INSERT queries for Mock Projects & Payment Requests
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- (Make sure you have already run supabase/projects_and_payments.sql first)

-- ============================================================
-- 1. INSERT 7 PROJECTS
-- ============================================================

-- Project: PRJ-2026-4102 - Greenview Villa (G+1) (Vikram Menon)
insert into public.projects (
  id, reference_code, project_name, customer_name, customer_email, customer_phone,
  site_address, status, project_health, current_step_index, grand_total,
  site_engineer_name, architect_name, builder_read, builder_note,
  payload, created_at, updated_at
) values (
  'demo-req-1',
  'PRJ-2026-4102',
  'Greenview Villa (G+1)',
  'Vikram Menon',
  'vikram.menon@gmail.com',
  '+91 98451 33410',
  'Whitefield, Bengaluru',
  'in_progress',
  'active',
  6,
  9051375,
  'Suresh Kumar',
  'Ar. Meenakshi Iyer',
  true,
  'Internal smooth plastering completed on Ground Floor; 1st Floor in progress.',
  '{"id":"demo-req-1","referenceCode":"PRJ-2026-4102","createdAt":"2026-06-17T19:05:26.742Z","status":"in_progress","projectHealth":"active","currentStepIndex":6,"builderRead":true,"builderNote":"Internal smooth plastering completed on Ground Floor; 1st Floor in progress.","customer":{"fullName":"Vikram Menon","email":"vikram.menon@gmail.com","phone":"+91 98451 33410","siteAddress":"Whitefield, Bengaluru","preferredStart":"Immediately","notes":"Turnkey construction with regular milestone updates."},"projectSnapshot":{"id":"demo-req-1","name":"Greenview Villa (G+1)","locationNote":"Whitefield, Bengaluru","areaInputMode":"direct","builtUpAreaPerFloor":1350,"plotArea":1200,"coveragePercent":75,"floors":2,"parkingArea":350,"qualityTier":"premium","cityTier":"tier1","useCustomRatePerSqFt":false,"customRatePerSqFt":2050,"customRates":{},"addOns":{"compoundWallEnabled":true,"compoundWallRft":140,"compoundWallRate":1450,"waterSumpEnabled":true,"waterSumpLitres":8000,"waterSumpRatePerLitre":25,"overheadTankEnabled":true,"overheadTankLitres":2000,"overheadTankRatePerLitre":18,"terraceTilesEnabled":false,"terraceTilesSqFt":900,"terraceTilesRatePerSqFt":95,"borewellEnabled":false,"borewellCost":150000,"septicTankEnabled":false,"septicTankCost":85000,"architectFeePercent":4,"contingencyPercent":5},"updatedAt":"2026-12-09T19:05:26.739Z"},"estimateSnapshot":{"totalBuiltUpArea":2700,"parkingArea":350,"effectiveArea":2910,"boqItems":[{"id":"cement","name":"Cement (50 kg Bags)","category":"civil","unit":"Bags","qtyPerSqFt":0.42,"quantity":1222.2,"defaultRate":487,"appliedRate":487,"isCustomRate":false,"totalCost":595211.4,"description":"For foundation, concrete, brickwork & plastering"},{"id":"steel","name":"TMT Steel","category":"civil","unit":"kg","qtyPerSqFt":4.05,"quantity":11785.5,"defaultRate":74,"appliedRate":74,"isCustomRate":false,"totalCost":872127,"description":"Steel rods for pillars, beams & roof slabs"},{"id":"sand","name":"Sand","category":"civil","unit":"cft","qtyPerSqFt":1.85,"quantity":5383.5,"defaultRate":85,"appliedRate":85,"isCustomRate":false,"totalCost":457597.5,"description":"For concrete mixing & wall plastering"},{"id":"aggregate","name":"Crushed Stone (Jelly)","category":"civil","unit":"cft","qtyPerSqFt":1.35,"quantity":3928.5000000000005,"defaultRate":60,"appliedRate":60,"isCustomRate":false,"totalCost":235710.00000000003,"description":"For concrete pillars, foundation & roof"},{"id":"bricks","name":"Bricks / Blocks","category":"civil","unit":"Nos","qtyPerSqFt":8.5,"quantity":24735,"defaultRate":15,"appliedRate":15,"isCustomRate":false,"totalCost":371025,"description":"Red bricks or lightweight blocks for walls"},{"id":"waterproofing","name":"Waterproofing & Anti-Termite","category":"civil","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2910,"defaultRate":67,"appliedRate":67,"isCustomRate":false,"totalCost":194970,"description":"Protects foundation, bathrooms & terrace from dampness"},{"id":"flooring","name":"Flooring & Wall Tiles","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1.3,"quantity":3783,"defaultRate":165,"appliedRate":165,"isCustomRate":false,"totalCost":624195,"description":"Room flooring, kitchen & bathroom wall tiles"},{"id":"doors_windows","name":"Doors, Windows & Grills","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2910,"defaultRate":308,"appliedRate":308,"isCustomRate":false,"totalCost":896280,"description":"Main door, room doors, windows & safety grills"},{"id":"paint","name":"Wall Putty & Paint","category":"finishing","unit":"Litres","qtyPerSqFt":0.18,"quantity":523.8,"defaultRate":560,"appliedRate":560,"isCustomRate":false,"totalCost":293328,"description":"Smooth wall putty, primer, inside & outside paint"},{"id":"kitchen_counter","name":"Kitchen Counter & Railings","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2910,"defaultRate":151,"appliedRate":151,"isCustomRate":false,"totalCost":439410,"description":"Granite kitchen platform, sink & staircase railings"},{"id":"plumbing","name":"Plumbing & Bathroom Fittings","category":"mep","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2910,"defaultRate":195,"appliedRate":195,"isCustomRate":false,"totalCost":567450,"description":"Water pipes, overhead tank, taps, showers & toilets"},{"id":"electrical","name":"Electrical Wiring & Switches","category":"mep","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2910,"defaultRate":175,"appliedRate":175,"isCustomRate":false,"totalCost":509250,"description":"Copper wiring, safety MCB box & modular switches"},{"id":"civil_labor","name":"Structure & Masonry Labor","category":"labor","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2910,"defaultRate":381,"appliedRate":381,"isCustomRate":false,"totalCost":1108710,"description":"Masons, helpers, steel & concrete workers"},{"id":"finishing_labor","name":"Finishing, Plumbing & Painting Labor","category":"labor","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2910,"defaultRate":246,"appliedRate":246,"isCustomRate":false,"totalCost":715860,"description":"Tile layers, carpenters, plumbers, electricians & painters"}],"categoryTotals":{"civil":2726640.9,"finishing":2253213,"mep":1076700,"labor":1824570},"constructionCost":7881123.9,"materialCost":6056553.9,"laborCost":1824570,"addOnsBreakdown":{"compoundWall":203000,"waterSump":200000,"overheadTank":36000,"terraceTiles":0,"borewell":0,"septicTank":0,"totalDirectAddOns":439000},"architectFee":315244.956,"contingencyFee":416006.195,"grandTotal":9051375.051,"effectiveRatePerSqFt":2708.29,"allInRatePerSqFt":2967.6639511475414,"estimatedMonths":13,"stages":[{"id":"foundation","stageNumber":1,"name":"Foundation","percentage":14,"startMonth":0,"endMonth":1.8,"durationMonths":1.8,"cost":1267192.5071400001,"cumulativeCost":1267192.5071400001,"milestones":["Excavation & footing"]},{"id":"plinth","stageNumber":2,"name":"Plinth","percentage":10,"startMonth":1.8,"endMonth":3.1,"durationMonths":1.3,"cost":905137.5051000001,"cumulativeCost":2172330.01224,"milestones":["Plinth beam & floor base"]},{"id":"superstructure","stageNumber":3,"name":"Structure & Roof","percentage":24,"startMonth":3.1,"endMonth":6.5,"durationMonths":3.4,"cost":2172330.0122400005,"cumulativeCost":4344660.02448,"milestones":["Pillars, beams & roof slabs"]},{"id":"masonry","stageNumber":4,"name":"Walls & Plastering","percentage":16,"startMonth":6.5,"endMonth":8.7,"durationMonths":2.2,"cost":1448220.0081600002,"cumulativeCost":5792880.032640001,"milestones":["Brickwork & plastering"]},{"id":"flooring_joinery","stageNumber":5,"name":"Flooring & Doors","percentage":20,"startMonth":8.7,"endMonth":11,"durationMonths":2.3,"cost":1810275.0102000001,"cumulativeCost":7603155.042840001,"milestones":["Tiles, doors & windows"]},{"id":"mep_handover","stageNumber":6,"name":"Painting & Handover","percentage":16,"startMonth":11,"endMonth":13,"durationMonths":2,"cost":1448220.0081600002,"cumulativeCost":9051375.051,"milestones":["Paint, fittings & move-in"]}]},"resourceAllocation":{"siteEngineerName":"Suresh Kumar","siteEngineerPhone":"+91 98450 22341","architectName":"Ar. Meenakshi Iyer","architectPhone":"+91 98452 70114","workersCount":16,"allocatedMaterials":[],"updatedAt":"2026-06-17T19:05:26.742Z"},"stepDates":{"0":{"startDate":"2026-06-17T19:05:26.742Z","endDate":"2026-06-19T19:05:26.742Z"},"1":{"startDate":"2026-06-19T19:05:26.742Z","endDate":"2026-06-24T19:05:26.742Z"},"2":{"startDate":"2026-06-24T19:05:26.742Z","endDate":"2026-07-04T19:05:26.742Z"},"3":{"startDate":"2026-07-04T19:05:26.742Z","endDate":"2026-07-11T19:05:26.742Z"},"4":{"startDate":"2026-07-11T19:05:26.742Z","endDate":"2026-10-12T19:05:26.742Z"},"5":{"startDate":"2026-10-12T19:05:26.742Z","endDate":"2027-01-22T19:05:26.742Z"},"6":{"startDate":"2027-01-22T19:05:26.742Z"}},"vendors":[{"id":"ven-cement","category":"Cement & Sand","vendorName":"Sri Venkateswara Building Supplies","brands":"UltraTech OPC 53 / River & M-Sand","contactPerson":"Mahesh Reddy","phone":"+91 98450 61201","rating":4.8,"status":"active"},{"id":"ven-steel","category":"Steel","vendorName":"Deccan TMT & Steel Traders","brands":"Tata Tiscon / JSW Fe550D TMT","contactPerson":"Rajesh Agarwal","phone":"+91 98451 77432","rating":4.7,"status":"completed"},{"id":"ven-bricks","category":"Bricks & AAC Blocks","vendorName":"Namma EcoBlock & Clay Works","brands":"Renacon AAC Blocks / Wire-cut Bricks","contactPerson":"Prakash Gowda","phone":"+91 97400 88214","rating":4.5,"status":"active"},{"id":"ven-tiles","category":"Tiles & Granite","vendorName":"Kajaria & Somany Tile Studio","brands":"Kajaria Vitrified / Sadarahalli Granite","contactPerson":"Sunita Jain","phone":"+91 98802 33910","rating":4.9,"status":"active"},{"id":"ven-paint","category":"Paint & Putty","vendorName":"Shree Balaji Paints & Hardware","brands":"Asian Paints Royale / Birla White Putty","contactPerson":"Venkat Rao","phone":"+91 99001 52108","rating":4.6,"status":"scheduled"},{"id":"ven-upvc","category":"UPVC Windows","vendorName":"Apex Fenesta UPVC Systems","brands":"Fenesta / Saint-Gobain Toughened Glass","contactPerson":"Deepak Nair","phone":"+91 98454 90233","rating":4.8,"status":"active"},{"id":"ven-doors","category":"Doors & Frames","vendorName":"Royal Teak & Flush Door Mart","brands":"Burma Teak Main Door / WPC & Flush Doors","contactPerson":"Imran Pasha","phone":"+91 96112 44871","rating":4.7,"status":"active"},{"id":"ven-grill","category":"Grill & Fabrication","vendorName":"Metro MS & SS Fabrication Works","brands":"MS Safety Grills / Main Gate / SS Railings","contactPerson":"Santosh Kumar","phone":"+91 97418 65092","rating":4.4,"status":"active"},{"id":"ven-plumbing","category":"Plumbing & Sanitaryware","vendorName":"Cauvery Bath & Pipe World","brands":"Ashirvad CPVC / Jaquar & Hindware","contactPerson":"Harish Shetty","phone":"+91 98456 21804","rating":4.8,"status":"active"},{"id":"ven-electrical","category":"Electrical & Switches","vendorName":"Shakti Electricals & Lighting","brands":"Finolex FRLS Wires / Legrand Modular","contactPerson":"Naveen Kulkarni","phone":"+91 99805 73419","rating":4.7,"status":"active"}]}'::jsonb,
  '2026-06-17T19:05:26.742Z'::timestamptz,
  now()
) on conflict (id) do update set
  reference_code = excluded.reference_code,
  project_name = excluded.project_name,
  customer_name = excluded.customer_name,
  customer_email = excluded.customer_email,
  customer_phone = excluded.customer_phone,
  site_address = excluded.site_address,
  status = excluded.status,
  project_health = excluded.project_health,
  current_step_index = excluded.current_step_index,
  grand_total = excluded.grand_total,
  site_engineer_name = excluded.site_engineer_name,
  architect_name = excluded.architect_name,
  builder_read = excluded.builder_read,
  builder_note = excluded.builder_note,
  payload = excluded.payload,
  updated_at = now();

-- Project: PRJ-2026-4189 - Lakshmi Nivas (G+1) (Srinivas Rao)
insert into public.projects (
  id, reference_code, project_name, customer_name, customer_email, customer_phone,
  site_address, status, project_health, current_step_index, grand_total,
  site_engineer_name, architect_name, builder_read, builder_note,
  payload, created_at, updated_at
) values (
  'demo-req-2',
  'PRJ-2026-4189',
  'Lakshmi Nivas (G+1)',
  'Srinivas Rao',
  'srinivas.rao@gmail.com',
  '+91 98490 71204',
  'Gachibowli, Hyderabad',
  'in_progress',
  'active',
  5,
  5939947,
  'Ananya Deshmukh',
  'Ar. Siddharth Verma',
  true,
  'Ground floor roof slab cured; 1st floor column reinforcement underway.',
  '{"id":"demo-req-2","referenceCode":"PRJ-2026-4189","createdAt":"2026-09-15T19:05:26.743Z","status":"in_progress","projectHealth":"active","currentStepIndex":5,"builderRead":true,"builderNote":"Ground floor roof slab cured; 1st floor column reinforcement underway.","customer":{"fullName":"Srinivas Rao","email":"srinivas.rao@gmail.com","phone":"+91 98490 71204","siteAddress":"Gachibowli, Hyderabad","preferredStart":"Immediately","notes":"Turnkey construction with regular milestone updates."},"projectSnapshot":{"id":"demo-req-2","name":"Lakshmi Nivas (G+1)","locationNote":"Gachibowli, Hyderabad","areaInputMode":"direct","builtUpAreaPerFloor":1100,"plotArea":1200,"coveragePercent":75,"floors":2,"parkingArea":250,"qualityTier":"standard","cityTier":"tier1","useCustomRatePerSqFt":false,"customRatePerSqFt":2050,"customRates":{},"addOns":{"compoundWallEnabled":true,"compoundWallRft":140,"compoundWallRate":1450,"waterSumpEnabled":true,"waterSumpLitres":8000,"waterSumpRatePerLitre":25,"overheadTankEnabled":true,"overheadTankLitres":2000,"overheadTankRatePerLitre":18,"terraceTilesEnabled":false,"terraceTilesSqFt":900,"terraceTilesRatePerSqFt":95,"borewellEnabled":false,"borewellCost":150000,"septicTankEnabled":false,"septicTankCost":85000,"architectFeePercent":4,"contingencyPercent":5},"updatedAt":"2026-12-09T19:05:26.743Z"},"estimateSnapshot":{"totalBuiltUpArea":2200,"parkingArea":250,"effectiveArea":2350,"boqItems":[{"id":"cement","name":"Cement (50 kg Bags)","category":"civil","unit":"Bags","qtyPerSqFt":0.42,"quantity":987,"defaultRate":459,"appliedRate":459,"isCustomRate":false,"totalCost":453033,"description":"For foundation, concrete, brickwork & plastering"},{"id":"steel","name":"TMT Steel","category":"civil","unit":"kg","qtyPerSqFt":4.05,"quantity":9517.5,"defaultRate":68,"appliedRate":68,"isCustomRate":false,"totalCost":647190,"description":"Steel rods for pillars, beams & roof slabs"},{"id":"sand","name":"Sand","category":"civil","unit":"cft","qtyPerSqFt":1.85,"quantity":4347.5,"defaultRate":76,"appliedRate":76,"isCustomRate":false,"totalCost":330410,"description":"For concrete mixing & wall plastering"},{"id":"aggregate","name":"Crushed Stone (Jelly)","category":"civil","unit":"cft","qtyPerSqFt":1.35,"quantity":3172.5,"defaultRate":54,"appliedRate":54,"isCustomRate":false,"totalCost":171315,"description":"For concrete pillars, foundation & roof"},{"id":"bricks","name":"Bricks / Blocks","category":"civil","unit":"Nos","qtyPerSqFt":8.5,"quantity":19975,"defaultRate":12,"appliedRate":12,"isCustomRate":false,"totalCost":239700,"description":"Red bricks or lightweight blocks for walls"},{"id":"waterproofing","name":"Waterproofing & Anti-Termite","category":"civil","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2350,"defaultRate":45,"appliedRate":45,"isCustomRate":false,"totalCost":105750,"description":"Protects foundation, bathrooms & terrace from dampness"},{"id":"flooring","name":"Flooring & Wall Tiles","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1.3,"quantity":3055,"defaultRate":105,"appliedRate":105,"isCustomRate":false,"totalCost":320775,"description":"Room flooring, kitchen & bathroom wall tiles"},{"id":"doors_windows","name":"Doors, Windows & Grills","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2350,"defaultRate":218,"appliedRate":218,"isCustomRate":false,"totalCost":512300,"description":"Main door, room doors, windows & safety grills"},{"id":"paint","name":"Wall Putty & Paint","category":"finishing","unit":"Litres","qtyPerSqFt":0.18,"quantity":423,"defaultRate":410,"appliedRate":410,"isCustomRate":false,"totalCost":173430,"description":"Smooth wall putty, primer, inside & outside paint"},{"id":"kitchen_counter","name":"Kitchen Counter & Railings","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2350,"defaultRate":95,"appliedRate":95,"isCustomRate":false,"totalCost":223250,"description":"Granite kitchen platform, sink & staircase railings"},{"id":"plumbing","name":"Plumbing & Bathroom Fittings","category":"mep","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2350,"defaultRate":135,"appliedRate":135,"isCustomRate":false,"totalCost":317250,"description":"Water pipes, overhead tank, taps, showers & toilets"},{"id":"electrical","name":"Electrical Wiring & Switches","category":"mep","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2350,"defaultRate":120,"appliedRate":120,"isCustomRate":false,"totalCost":282000,"description":"Copper wiring, safety MCB box & modular switches"},{"id":"civil_labor","name":"Structure & Masonry Labor","category":"labor","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2350,"defaultRate":336,"appliedRate":336,"isCustomRate":false,"totalCost":789600,"description":"Masons, helpers, steel & concrete workers"},{"id":"finishing_labor","name":"Finishing, Plumbing & Painting Labor","category":"labor","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2350,"defaultRate":196,"appliedRate":196,"isCustomRate":false,"totalCost":460600,"description":"Tile layers, carpenters, plumbers, electricians & painters"}],"categoryTotals":{"civil":1947398,"finishing":1229755,"mep":599250,"labor":1250200},"constructionCost":5026603,"materialCost":3776403,"laborCost":1250200,"addOnsBreakdown":{"compoundWall":203000,"waterSump":200000,"overheadTank":36000,"terraceTiles":0,"borewell":0,"septicTank":0,"totalDirectAddOns":439000},"architectFee":201064.12,"contingencyFee":273280.15,"grandTotal":5939947.2700000005,"effectiveRatePerSqFt":2138.98,"allInRatePerSqFt":2424.468273469388,"estimatedMonths":12,"stages":[{"id":"foundation","stageNumber":1,"name":"Foundation","percentage":14,"startMonth":0,"endMonth":1.7,"durationMonths":1.7,"cost":831592.6178,"cumulativeCost":831592.6178,"milestones":["Excavation & footing"]},{"id":"plinth","stageNumber":2,"name":"Plinth","percentage":10,"startMonth":1.7,"endMonth":2.9,"durationMonths":1.2,"cost":593994.7270000001,"cumulativeCost":1425587.3448,"milestones":["Plinth beam & floor base"]},{"id":"superstructure","stageNumber":3,"name":"Structure & Roof","percentage":24,"startMonth":2.9,"endMonth":6,"durationMonths":3.1,"cost":1425587.3448,"cumulativeCost":2851174.6896,"milestones":["Pillars, beams & roof slabs"]},{"id":"masonry","stageNumber":4,"name":"Walls & Plastering","percentage":16,"startMonth":6,"endMonth":8,"durationMonths":2,"cost":950391.5632000001,"cumulativeCost":3801566.2528000004,"milestones":["Brickwork & plastering"]},{"id":"flooring_joinery","stageNumber":5,"name":"Flooring & Doors","percentage":20,"startMonth":8,"endMonth":10.2,"durationMonths":2.2,"cost":1187989.4540000001,"cumulativeCost":4989555.706800001,"milestones":["Tiles, doors & windows"]},{"id":"mep_handover","stageNumber":6,"name":"Painting & Handover","percentage":16,"startMonth":10.2,"endMonth":12,"durationMonths":1.8,"cost":950391.5632000001,"cumulativeCost":5939947.2700000005,"milestones":["Paint, fittings & move-in"]}]},"resourceAllocation":{"siteEngineerName":"Ananya Deshmukh","siteEngineerPhone":"+91 98801 44512","architectName":"Ar. Siddharth Verma","architectPhone":"+91 98804 51290","workersCount":14,"allocatedMaterials":[],"updatedAt":"2026-09-15T19:05:26.743Z"},"stepDates":{"0":{"startDate":"2026-09-15T19:05:26.743Z","endDate":"2026-09-17T19:05:26.743Z"},"1":{"startDate":"2026-09-17T19:05:26.743Z","endDate":"2026-09-22T19:05:26.743Z"},"2":{"startDate":"2026-09-22T19:05:26.743Z","endDate":"2026-10-02T19:05:26.743Z"},"3":{"startDate":"2026-10-02T19:05:26.743Z","endDate":"2026-10-09T19:05:26.743Z"},"4":{"startDate":"2026-10-09T19:05:26.743Z","endDate":"2027-01-04T19:05:26.743Z"},"5":{"startDate":"2027-01-04T19:05:26.743Z"}},"vendors":[{"id":"ven-cement","category":"Cement & Sand","vendorName":"Sri Venkateswara Building Supplies","brands":"UltraTech OPC 53 / River & M-Sand","contactPerson":"Mahesh Reddy","phone":"+91 98450 61201","rating":4.8,"status":"active"},{"id":"ven-steel","category":"Steel","vendorName":"Deccan TMT & Steel Traders","brands":"Tata Tiscon / JSW Fe550D TMT","contactPerson":"Rajesh Agarwal","phone":"+91 98451 77432","rating":4.7,"status":"active"},{"id":"ven-bricks","category":"Bricks & AAC Blocks","vendorName":"Namma EcoBlock & Clay Works","brands":"Renacon AAC Blocks / Wire-cut Bricks","contactPerson":"Prakash Gowda","phone":"+91 97400 88214","rating":4.5,"status":"active"},{"id":"ven-tiles","category":"Tiles & Granite","vendorName":"Kajaria & Somany Tile Studio","brands":"Kajaria Vitrified / Sadarahalli Granite","contactPerson":"Sunita Jain","phone":"+91 98802 33910","rating":4.9,"status":"scheduled"},{"id":"ven-paint","category":"Paint & Putty","vendorName":"Shree Balaji Paints & Hardware","brands":"Asian Paints Royale / Birla White Putty","contactPerson":"Venkat Rao","phone":"+91 99001 52108","rating":4.6,"status":"scheduled"},{"id":"ven-upvc","category":"UPVC Windows","vendorName":"Apex Fenesta UPVC Systems","brands":"Fenesta / Saint-Gobain Toughened Glass","contactPerson":"Deepak Nair","phone":"+91 98454 90233","rating":4.8,"status":"scheduled"},{"id":"ven-doors","category":"Doors & Frames","vendorName":"Royal Teak & Flush Door Mart","brands":"Burma Teak Main Door / WPC & Flush Doors","contactPerson":"Imran Pasha","phone":"+91 96112 44871","rating":4.7,"status":"scheduled"},{"id":"ven-grill","category":"Grill & Fabrication","vendorName":"Metro MS & SS Fabrication Works","brands":"MS Safety Grills / Main Gate / SS Railings","contactPerson":"Santosh Kumar","phone":"+91 97418 65092","rating":4.4,"status":"scheduled"},{"id":"ven-plumbing","category":"Plumbing & Sanitaryware","vendorName":"Cauvery Bath & Pipe World","brands":"Ashirvad CPVC / Jaquar & Hindware","contactPerson":"Harish Shetty","phone":"+91 98456 21804","rating":4.8,"status":"active"},{"id":"ven-electrical","category":"Electrical & Switches","vendorName":"Shakti Electricals & Lighting","brands":"Finolex FRLS Wires / Legrand Modular","contactPerson":"Naveen Kulkarni","phone":"+91 99805 73419","rating":4.7,"status":"active"}]}'::jsonb,
  '2026-09-15T19:05:26.743Z'::timestamptz,
  now()
) on conflict (id) do update set
  reference_code = excluded.reference_code,
  project_name = excluded.project_name,
  customer_name = excluded.customer_name,
  customer_email = excluded.customer_email,
  customer_phone = excluded.customer_phone,
  site_address = excluded.site_address,
  status = excluded.status,
  project_health = excluded.project_health,
  current_step_index = excluded.current_step_index,
  grand_total = excluded.grand_total,
  site_engineer_name = excluded.site_engineer_name,
  architect_name = excluded.architect_name,
  builder_read = excluded.builder_read,
  builder_note = excluded.builder_note,
  payload = excluded.payload,
  updated_at = now();

-- Project: PRJ-2026-4215 - Palm Grove Duplex (Deepak Nair)
insert into public.projects (
  id, reference_code, project_name, customer_name, customer_email, customer_phone,
  site_address, status, project_health, current_step_index, grand_total,
  site_engineer_name, architect_name, builder_read, builder_note,
  payload, created_at, updated_at
) values (
  'demo-req-3',
  'PRJ-2026-4215',
  'Palm Grove Duplex',
  'Deepak Nair',
  'deepak.nair@gmail.com',
  '+91 98952 44019',
  'Edappally, Kochi',
  'in_progress',
  'active',
  7,
  7827340,
  'Karthik Reddy',
  'Ar. Kavya Shetty',
  true,
  'Vitrified flooring completed; UPVC windows & granite kitchen counter scheduled.',
  '{"id":"demo-req-3","referenceCode":"PRJ-2026-4215","createdAt":"2026-04-23T19:05:26.743Z","status":"in_progress","projectHealth":"active","currentStepIndex":7,"builderRead":true,"builderNote":"Vitrified flooring completed; UPVC windows & granite kitchen counter scheduled.","customer":{"fullName":"Deepak Nair","email":"deepak.nair@gmail.com","phone":"+91 98952 44019","siteAddress":"Edappally, Kochi","preferredStart":"Immediately","notes":"Turnkey construction with regular milestone updates."},"projectSnapshot":{"id":"demo-req-3","name":"Palm Grove Duplex","locationNote":"Edappally, Kochi","areaInputMode":"direct","builtUpAreaPerFloor":1250,"plotArea":1200,"coveragePercent":75,"floors":2,"parkingArea":300,"qualityTier":"premium","cityTier":"tier2","useCustomRatePerSqFt":false,"customRatePerSqFt":2050,"customRates":{},"addOns":{"compoundWallEnabled":true,"compoundWallRft":140,"compoundWallRate":1450,"waterSumpEnabled":true,"waterSumpLitres":8000,"waterSumpRatePerLitre":25,"overheadTankEnabled":true,"overheadTankLitres":2000,"overheadTankRatePerLitre":18,"terraceTilesEnabled":false,"terraceTilesSqFt":900,"terraceTilesRatePerSqFt":95,"borewellEnabled":false,"borewellCost":150000,"septicTankEnabled":false,"septicTankCost":85000,"architectFeePercent":4,"contingencyPercent":5},"updatedAt":"2026-12-09T19:05:26.743Z"},"estimateSnapshot":{"totalBuiltUpArea":2500,"parkingArea":300,"effectiveArea":2680,"boqItems":[{"id":"cement","name":"Cement (50 kg Bags)","category":"civil","unit":"Bags","qtyPerSqFt":0.42,"quantity":1125.6,"defaultRate":435,"appliedRate":435,"isCustomRate":false,"totalCost":489635.99999999994,"description":"For foundation, concrete, brickwork & plastering"},{"id":"steel","name":"TMT Steel","category":"civil","unit":"kg","qtyPerSqFt":4.05,"quantity":10854,"defaultRate":74,"appliedRate":74,"isCustomRate":false,"totalCost":803196,"description":"Steel rods for pillars, beams & roof slabs"},{"id":"sand","name":"Sand","category":"civil","unit":"cft","qtyPerSqFt":1.85,"quantity":4958,"defaultRate":76,"appliedRate":76,"isCustomRate":false,"totalCost":376808,"description":"For concrete mixing & wall plastering"},{"id":"aggregate","name":"Crushed Stone (Jelly)","category":"civil","unit":"cft","qtyPerSqFt":1.35,"quantity":3618.0000000000005,"defaultRate":54,"appliedRate":54,"isCustomRate":false,"totalCost":195372.00000000003,"description":"For concrete pillars, foundation & roof"},{"id":"bricks","name":"Bricks / Blocks","category":"civil","unit":"Nos","qtyPerSqFt":8.5,"quantity":22780,"defaultRate":13,"appliedRate":13,"isCustomRate":false,"totalCost":296140,"description":"Red bricks or lightweight blocks for walls"},{"id":"waterproofing","name":"Waterproofing & Anti-Termite","category":"civil","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2680,"defaultRate":60,"appliedRate":60,"isCustomRate":false,"totalCost":160800,"description":"Protects foundation, bathrooms & terrace from dampness"},{"id":"flooring","name":"Flooring & Wall Tiles","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1.3,"quantity":3484,"defaultRate":165,"appliedRate":165,"isCustomRate":false,"totalCost":574860,"description":"Room flooring, kitchen & bathroom wall tiles"},{"id":"doors_windows","name":"Doors, Windows & Grills","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2680,"defaultRate":275,"appliedRate":275,"isCustomRate":false,"totalCost":737000,"description":"Main door, room doors, windows & safety grills"},{"id":"paint","name":"Wall Putty & Paint","category":"finishing","unit":"Litres","qtyPerSqFt":0.18,"quantity":482.4,"defaultRate":560,"appliedRate":560,"isCustomRate":false,"totalCost":270144,"description":"Smooth wall putty, primer, inside & outside paint"},{"id":"kitchen_counter","name":"Kitchen Counter & Railings","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2680,"defaultRate":135,"appliedRate":135,"isCustomRate":false,"totalCost":361800,"description":"Granite kitchen platform, sink & staircase railings"},{"id":"plumbing","name":"Plumbing & Bathroom Fittings","category":"mep","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2680,"defaultRate":195,"appliedRate":195,"isCustomRate":false,"totalCost":522600,"description":"Water pipes, overhead tank, taps, showers & toilets"},{"id":"electrical","name":"Electrical Wiring & Switches","category":"mep","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2680,"defaultRate":175,"appliedRate":175,"isCustomRate":false,"totalCost":469000,"description":"Copper wiring, safety MCB box & modular switches"},{"id":"civil_labor","name":"Structure & Masonry Labor","category":"labor","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2680,"defaultRate":340,"appliedRate":340,"isCustomRate":false,"totalCost":911200,"description":"Masons, helpers, steel & concrete workers"},{"id":"finishing_labor","name":"Finishing, Plumbing & Painting Labor","category":"labor","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2680,"defaultRate":220,"appliedRate":220,"isCustomRate":false,"totalCost":589600,"description":"Tile layers, carpenters, plumbers, electricians & painters"}],"categoryTotals":{"civil":2321952,"finishing":1943804,"mep":991600,"labor":1500800},"constructionCost":6758156,"materialCost":5257356,"laborCost":1500800,"addOnsBreakdown":{"compoundWall":203000,"waterSump":200000,"overheadTank":36000,"terraceTiles":0,"borewell":0,"septicTank":0,"totalDirectAddOns":439000},"architectFee":270326.24,"contingencyFee":359857.8,"grandTotal":7827340.04,"effectiveRatePerSqFt":2521.7,"allInRatePerSqFt":2795.4785857142856,"estimatedMonths":12,"stages":[{"id":"foundation","stageNumber":1,"name":"Foundation","percentage":14,"startMonth":0,"endMonth":1.7,"durationMonths":1.7,"cost":1095827.6056000001,"cumulativeCost":1095827.6056000001,"milestones":["Excavation & footing"]},{"id":"plinth","stageNumber":2,"name":"Plinth","percentage":10,"startMonth":1.7,"endMonth":2.9,"durationMonths":1.2,"cost":782734.0040000001,"cumulativeCost":1878561.6096,"milestones":["Plinth beam & floor base"]},{"id":"superstructure","stageNumber":3,"name":"Structure & Roof","percentage":24,"startMonth":2.9,"endMonth":6,"durationMonths":3.1,"cost":1878561.6096,"cumulativeCost":3757123.2192,"milestones":["Pillars, beams & roof slabs"]},{"id":"masonry","stageNumber":4,"name":"Walls & Plastering","percentage":16,"startMonth":6,"endMonth":8,"durationMonths":2,"cost":1252374.4064,"cumulativeCost":5009497.6256,"milestones":["Brickwork & plastering"]},{"id":"flooring_joinery","stageNumber":5,"name":"Flooring & Doors","percentage":20,"startMonth":8,"endMonth":10.2,"durationMonths":2.2,"cost":1565468.0080000001,"cumulativeCost":6574965.6336,"milestones":["Tiles, doors & windows"]},{"id":"mep_handover","stageNumber":6,"name":"Painting & Handover","percentage":16,"startMonth":10.2,"endMonth":12,"durationMonths":1.8,"cost":1252374.4064,"cumulativeCost":7827340.04,"milestones":["Paint, fittings & move-in"]}]},"resourceAllocation":{"siteEngineerName":"Karthik Reddy","siteEngineerPhone":"+91 97412 88903","architectName":"Ar. Kavya Shetty","architectPhone":"+91 97409 38821","workersCount":12,"allocatedMaterials":[],"updatedAt":"2026-04-23T19:05:26.743Z"},"stepDates":{"0":{"startDate":"2026-04-23T19:05:26.743Z","endDate":"2026-04-25T19:05:26.743Z"},"1":{"startDate":"2026-04-25T19:05:26.743Z","endDate":"2026-04-30T19:05:26.743Z"},"2":{"startDate":"2026-04-30T19:05:26.743Z","endDate":"2026-05-10T19:05:26.743Z"},"3":{"startDate":"2026-05-10T19:05:26.743Z","endDate":"2026-05-17T19:05:26.743Z"},"4":{"startDate":"2026-05-17T19:05:26.743Z","endDate":"2026-08-12T19:05:26.743Z"},"5":{"startDate":"2026-08-12T19:05:26.743Z","endDate":"2026-11-13T19:05:26.743Z"},"6":{"startDate":"2026-11-13T19:05:26.743Z","endDate":"2027-01-12T19:05:26.743Z"},"7":{"startDate":"2027-01-12T19:05:26.743Z"}},"vendors":[{"id":"ven-cement","category":"Cement & Sand","vendorName":"Sri Venkateswara Building Supplies","brands":"UltraTech OPC 53 / River & M-Sand","contactPerson":"Mahesh Reddy","phone":"+91 98450 61201","rating":4.8,"status":"completed"},{"id":"ven-steel","category":"Steel","vendorName":"Deccan TMT & Steel Traders","brands":"Tata Tiscon / JSW Fe550D TMT","contactPerson":"Rajesh Agarwal","phone":"+91 98451 77432","rating":4.7,"status":"completed"},{"id":"ven-bricks","category":"Bricks & AAC Blocks","vendorName":"Namma EcoBlock & Clay Works","brands":"Renacon AAC Blocks / Wire-cut Bricks","contactPerson":"Prakash Gowda","phone":"+91 97400 88214","rating":4.5,"status":"completed"},{"id":"ven-tiles","category":"Tiles & Granite","vendorName":"Kajaria & Somany Tile Studio","brands":"Kajaria Vitrified / Sadarahalli Granite","contactPerson":"Sunita Jain","phone":"+91 98802 33910","rating":4.9,"status":"active"},{"id":"ven-paint","category":"Paint & Putty","vendorName":"Shree Balaji Paints & Hardware","brands":"Asian Paints Royale / Birla White Putty","contactPerson":"Venkat Rao","phone":"+91 99001 52108","rating":4.6,"status":"active"},{"id":"ven-upvc","category":"UPVC Windows","vendorName":"Apex Fenesta UPVC Systems","brands":"Fenesta / Saint-Gobain Toughened Glass","contactPerson":"Deepak Nair","phone":"+91 98454 90233","rating":4.8,"status":"active"},{"id":"ven-doors","category":"Doors & Frames","vendorName":"Royal Teak & Flush Door Mart","brands":"Burma Teak Main Door / WPC & Flush Doors","contactPerson":"Imran Pasha","phone":"+91 96112 44871","rating":4.7,"status":"active"},{"id":"ven-grill","category":"Grill & Fabrication","vendorName":"Metro MS & SS Fabrication Works","brands":"MS Safety Grills / Main Gate / SS Railings","contactPerson":"Santosh Kumar","phone":"+91 97418 65092","rating":4.4,"status":"active"},{"id":"ven-plumbing","category":"Plumbing & Sanitaryware","vendorName":"Cauvery Bath & Pipe World","brands":"Ashirvad CPVC / Jaquar & Hindware","contactPerson":"Harish Shetty","phone":"+91 98456 21804","rating":4.8,"status":"active"},{"id":"ven-electrical","category":"Electrical & Switches","vendorName":"Shakti Electricals & Lighting","brands":"Finolex FRLS Wires / Legrand Modular","contactPerson":"Naveen Kulkarni","phone":"+91 99805 73419","rating":4.7,"status":"active"}]}'::jsonb,
  '2026-04-23T19:05:26.743Z'::timestamptz,
  now()
) on conflict (id) do update set
  reference_code = excluded.reference_code,
  project_name = excluded.project_name,
  customer_name = excluded.customer_name,
  customer_email = excluded.customer_email,
  customer_phone = excluded.customer_phone,
  site_address = excluded.site_address,
  status = excluded.status,
  project_health = excluded.project_health,
  current_step_index = excluded.current_step_index,
  grand_total = excluded.grand_total,
  site_engineer_name = excluded.site_engineer_name,
  architect_name = excluded.architect_name,
  builder_read = excluded.builder_read,
  builder_note = excluded.builder_note,
  payload = excluded.payload,
  updated_at = now();

-- Project: PRJ-2026-4290 - Shanti Nilayam (G+0) (Kavitha Sharma)
insert into public.projects (
  id, reference_code, project_name, customer_name, customer_email, customer_phone,
  site_address, status, project_health, current_step_index, grand_total,
  site_engineer_name, architect_name, builder_read, builder_note,
  payload, created_at, updated_at
) values (
  'demo-req-4',
  'PRJ-2026-4290',
  'Shanti Nilayam (G+0)',
  'Kavitha Sharma',
  'kavitha.sharma@gmail.com',
  '+91 99012 55873',
  'Vijayanagar, Mysuru',
  'in_progress',
  'active',
  4,
  2631809,
  'Mohammed Irfan',
  'Ar. Rohan Deshpande',
  true,
  'Footing excavation done; PCC bed & isolated footings poured.',
  '{"id":"demo-req-4","referenceCode":"PRJ-2026-4290","createdAt":"2026-11-19T19:05:26.743Z","status":"in_progress","projectHealth":"active","currentStepIndex":4,"builderRead":true,"builderNote":"Footing excavation done; PCC bed & isolated footings poured.","customer":{"fullName":"Kavitha Sharma","email":"kavitha.sharma@gmail.com","phone":"+91 99012 55873","siteAddress":"Vijayanagar, Mysuru","preferredStart":"Immediately","notes":"Turnkey construction with regular milestone updates."},"projectSnapshot":{"id":"demo-req-4","name":"Shanti Nilayam (G+0)","locationNote":"Vijayanagar, Mysuru","areaInputMode":"direct","builtUpAreaPerFloor":1150,"plotArea":1200,"coveragePercent":75,"floors":1,"parkingArea":200,"qualityTier":"basic","cityTier":"tier2","useCustomRatePerSqFt":false,"customRatePerSqFt":2050,"customRates":{},"addOns":{"compoundWallEnabled":true,"compoundWallRft":140,"compoundWallRate":1450,"waterSumpEnabled":true,"waterSumpLitres":8000,"waterSumpRatePerLitre":25,"overheadTankEnabled":true,"overheadTankLitres":2000,"overheadTankRatePerLitre":18,"terraceTilesEnabled":false,"terraceTilesSqFt":900,"terraceTilesRatePerSqFt":95,"borewellEnabled":false,"borewellCost":150000,"septicTankEnabled":false,"septicTankCost":85000,"architectFeePercent":4,"contingencyPercent":5},"updatedAt":"2026-12-09T19:05:26.743Z"},"estimateSnapshot":{"totalBuiltUpArea":1150,"parkingArea":200,"effectiveArea":1270,"boqItems":[{"id":"cement","name":"Cement (50 kg Bags)","category":"civil","unit":"Bags","qtyPerSqFt":0.42,"quantity":533.4,"defaultRate":380,"appliedRate":380,"isCustomRate":false,"totalCost":202692,"description":"For foundation, concrete, brickwork & plastering"},{"id":"steel","name":"TMT Steel","category":"civil","unit":"kg","qtyPerSqFt":3.8,"quantity":4826,"defaultRate":64,"appliedRate":64,"isCustomRate":false,"totalCost":308864,"description":"Steel rods for pillars, beams & roof slabs"},{"id":"sand","name":"Sand","category":"civil","unit":"cft","qtyPerSqFt":1.85,"quantity":2349.5,"defaultRate":58,"appliedRate":58,"isCustomRate":false,"totalCost":136271,"description":"For concrete mixing & wall plastering"},{"id":"aggregate","name":"Crushed Stone (Jelly)","category":"civil","unit":"cft","qtyPerSqFt":1.35,"quantity":1714.5,"defaultRate":42,"appliedRate":42,"isCustomRate":false,"totalCost":72009,"description":"For concrete pillars, foundation & roof"},{"id":"bricks","name":"Bricks / Blocks","category":"civil","unit":"Nos","qtyPerSqFt":8.5,"quantity":10795,"defaultRate":9,"appliedRate":9,"isCustomRate":false,"totalCost":97155,"description":"Red bricks or lightweight blocks for walls"},{"id":"waterproofing","name":"Waterproofing & Anti-Termite","category":"civil","unit":"sq. ft.","qtyPerSqFt":1,"quantity":1270,"defaultRate":25,"appliedRate":25,"isCustomRate":false,"totalCost":31750,"description":"Protects foundation, bathrooms & terrace from dampness"},{"id":"flooring","name":"Flooring & Wall Tiles","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1.3,"quantity":1651,"defaultRate":65,"appliedRate":65,"isCustomRate":false,"totalCost":107315,"description":"Room flooring, kitchen & bathroom wall tiles"},{"id":"doors_windows","name":"Doors, Windows & Grills","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1,"quantity":1270,"defaultRate":135,"appliedRate":135,"isCustomRate":false,"totalCost":171450,"description":"Main door, room doors, windows & safety grills"},{"id":"paint","name":"Wall Putty & Paint","category":"finishing","unit":"Litres","qtyPerSqFt":0.18,"quantity":228.6,"defaultRate":280,"appliedRate":280,"isCustomRate":false,"totalCost":64008,"description":"Smooth wall putty, primer, inside & outside paint"},{"id":"kitchen_counter","name":"Kitchen Counter & Railings","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1,"quantity":1270,"defaultRate":55,"appliedRate":55,"isCustomRate":false,"totalCost":69850,"description":"Granite kitchen platform, sink & staircase railings"},{"id":"plumbing","name":"Plumbing & Bathroom Fittings","category":"mep","unit":"sq. ft.","qtyPerSqFt":1,"quantity":1270,"defaultRate":95,"appliedRate":95,"isCustomRate":false,"totalCost":120650,"description":"Water pipes, overhead tank, taps, showers & toilets"},{"id":"electrical","name":"Electrical Wiring & Switches","category":"mep","unit":"sq. ft.","qtyPerSqFt":1,"quantity":1270,"defaultRate":85,"appliedRate":85,"isCustomRate":false,"totalCost":107950,"description":"Copper wiring, safety MCB box & modular switches"},{"id":"civil_labor","name":"Structure & Masonry Labor","category":"labor","unit":"sq. ft.","qtyPerSqFt":1,"quantity":1270,"defaultRate":260,"appliedRate":260,"isCustomRate":false,"totalCost":330200,"description":"Masons, helpers, steel & concrete workers"},{"id":"finishing_labor","name":"Finishing, Plumbing & Painting Labor","category":"labor","unit":"sq. ft.","qtyPerSqFt":1,"quantity":1270,"defaultRate":135,"appliedRate":135,"isCustomRate":false,"totalCost":171450,"description":"Tile layers, carpenters, plumbers, electricians & painters"}],"categoryTotals":{"civil":848741,"finishing":412623,"mep":228600,"labor":501650},"constructionCost":1991614,"materialCost":1489964,"laborCost":501650,"addOnsBreakdown":{"compoundWall":203000,"waterSump":200000,"overheadTank":36000,"terraceTiles":0,"borewell":0,"septicTank":0,"totalDirectAddOns":439000},"architectFee":79664.56,"contingencyFee":121530.7,"grandTotal":2631809.2600000002,"effectiveRatePerSqFt":1568.2,"allInRatePerSqFt":1949.488340740741,"estimatedMonths":8,"stages":[{"id":"foundation","stageNumber":1,"name":"Foundation","percentage":14,"startMonth":0,"endMonth":1.1,"durationMonths":1.1,"cost":368453.2964,"cumulativeCost":368453.2964,"milestones":["Excavation & footing"]},{"id":"plinth","stageNumber":2,"name":"Plinth","percentage":10,"startMonth":1.1,"endMonth":1.9,"durationMonths":0.8,"cost":263180.92600000004,"cumulativeCost":631634.2224000001,"milestones":["Plinth beam & floor base"]},{"id":"superstructure","stageNumber":3,"name":"Structure & Roof","percentage":24,"startMonth":1.9,"endMonth":4,"durationMonths":2.1,"cost":631634.2224000001,"cumulativeCost":1263268.4448000002,"milestones":["Pillars, beams & roof slabs"]},{"id":"masonry","stageNumber":4,"name":"Walls & Plastering","percentage":16,"startMonth":4,"endMonth":5.4,"durationMonths":1.4,"cost":421089.48160000006,"cumulativeCost":1684357.9264000002,"milestones":["Brickwork & plastering"]},{"id":"flooring_joinery","stageNumber":5,"name":"Flooring & Doors","percentage":20,"startMonth":5.4,"endMonth":6.8,"durationMonths":1.4,"cost":526361.8520000001,"cumulativeCost":2210719.7784,"milestones":["Tiles, doors & windows"]},{"id":"mep_handover","stageNumber":6,"name":"Painting & Handover","percentage":16,"startMonth":6.8,"endMonth":8,"durationMonths":1.2,"cost":421089.48160000006,"cumulativeCost":2631809.2600000002,"milestones":["Paint, fittings & move-in"]}]},"resourceAllocation":{"siteEngineerName":"Mohammed Irfan","siteEngineerPhone":"+91 99002 61745","architectName":"Ar. Rohan Deshpande","architectPhone":"+91 99008 64312","workersCount":10,"allocatedMaterials":[],"updatedAt":"2026-11-19T19:05:26.743Z"},"stepDates":{"0":{"startDate":"2026-11-19T19:05:26.743Z","endDate":"2026-11-21T19:05:26.743Z"},"1":{"startDate":"2026-11-21T19:05:26.743Z","endDate":"2026-11-26T19:05:26.743Z"},"2":{"startDate":"2026-11-26T19:05:26.743Z","endDate":"2026-12-06T19:05:26.743Z"},"3":{"startDate":"2026-12-06T19:05:26.743Z","endDate":"2026-12-13T19:05:26.743Z"},"4":{"startDate":"2026-12-13T19:05:26.743Z"}},"vendors":[{"id":"ven-cement","category":"Cement & Sand","vendorName":"Sri Venkateswara Building Supplies","brands":"UltraTech OPC 53 / River & M-Sand","contactPerson":"Mahesh Reddy","phone":"+91 98450 61201","rating":4.8,"status":"active"},{"id":"ven-steel","category":"Steel","vendorName":"Deccan TMT & Steel Traders","brands":"Tata Tiscon / JSW Fe550D TMT","contactPerson":"Rajesh Agarwal","phone":"+91 98451 77432","rating":4.7,"status":"active"},{"id":"ven-bricks","category":"Bricks & AAC Blocks","vendorName":"Namma EcoBlock & Clay Works","brands":"Renacon AAC Blocks / Wire-cut Bricks","contactPerson":"Prakash Gowda","phone":"+91 97400 88214","rating":4.5,"status":"scheduled"},{"id":"ven-tiles","category":"Tiles & Granite","vendorName":"Kajaria & Somany Tile Studio","brands":"Kajaria Vitrified / Sadarahalli Granite","contactPerson":"Sunita Jain","phone":"+91 98802 33910","rating":4.9,"status":"scheduled"},{"id":"ven-paint","category":"Paint & Putty","vendorName":"Shree Balaji Paints & Hardware","brands":"Asian Paints Royale / Birla White Putty","contactPerson":"Venkat Rao","phone":"+91 99001 52108","rating":4.6,"status":"scheduled"},{"id":"ven-upvc","category":"UPVC Windows","vendorName":"Apex Fenesta UPVC Systems","brands":"Fenesta / Saint-Gobain Toughened Glass","contactPerson":"Deepak Nair","phone":"+91 98454 90233","rating":4.8,"status":"scheduled"},{"id":"ven-doors","category":"Doors & Frames","vendorName":"Royal Teak & Flush Door Mart","brands":"Burma Teak Main Door / WPC & Flush Doors","contactPerson":"Imran Pasha","phone":"+91 96112 44871","rating":4.7,"status":"scheduled"},{"id":"ven-grill","category":"Grill & Fabrication","vendorName":"Metro MS & SS Fabrication Works","brands":"MS Safety Grills / Main Gate / SS Railings","contactPerson":"Santosh Kumar","phone":"+91 97418 65092","rating":4.4,"status":"scheduled"},{"id":"ven-plumbing","category":"Plumbing & Sanitaryware","vendorName":"Cauvery Bath & Pipe World","brands":"Ashirvad CPVC / Jaquar & Hindware","contactPerson":"Harish Shetty","phone":"+91 98456 21804","rating":4.8,"status":"scheduled"},{"id":"ven-electrical","category":"Electrical & Switches","vendorName":"Shakti Electricals & Lighting","brands":"Finolex FRLS Wires / Legrand Modular","contactPerson":"Naveen Kulkarni","phone":"+91 99805 73419","rating":4.7,"status":"scheduled"}]}'::jsonb,
  '2026-11-19T19:05:26.743Z'::timestamptz,
  now()
) on conflict (id) do update set
  reference_code = excluded.reference_code,
  project_name = excluded.project_name,
  customer_name = excluded.customer_name,
  customer_email = excluded.customer_email,
  customer_phone = excluded.customer_phone,
  site_address = excluded.site_address,
  status = excluded.status,
  project_health = excluded.project_health,
  current_step_index = excluded.current_step_index,
  grand_total = excluded.grand_total,
  site_engineer_name = excluded.site_engineer_name,
  architect_name = excluded.architect_name,
  builder_read = excluded.builder_read,
  builder_note = excluded.builder_note,
  payload = excluded.payload,
  updated_at = now();

-- Project: PRJ-2026-4318 - Sunrise Residency (G+2) (Nikhil Kulkarni)
insert into public.projects (
  id, reference_code, project_name, customer_name, customer_email, customer_phone,
  site_address, status, project_health, current_step_index, grand_total,
  site_engineer_name, architect_name, builder_read, builder_note,
  payload, created_at, updated_at
) values (
  'demo-req-5',
  'PRJ-2026-4318',
  'Sunrise Residency (G+2)',
  'Nikhil Kulkarni',
  'nikhil.kulkarni@gmail.com',
  '+91 98220 67192',
  'Baner, Pune',
  'in_progress',
  'delayed',
  5,
  8075009,
  'Priya Nair',
  'Ar. Meenakshi Iyer',
  true,
  'Roof concreting delayed by 5 days due to heavy rains; resuming this week.',
  '{"id":"demo-req-5","referenceCode":"PRJ-2026-4318","createdAt":"2026-08-11T19:05:26.743Z","status":"in_progress","projectHealth":"delayed","currentStepIndex":5,"builderRead":true,"builderNote":"Roof concreting delayed by 5 days due to heavy rains; resuming this week.","customer":{"fullName":"Nikhil Kulkarni","email":"nikhil.kulkarni@gmail.com","phone":"+91 98220 67192","siteAddress":"Baner, Pune","preferredStart":"Immediately","notes":"Turnkey construction with regular milestone updates."},"projectSnapshot":{"id":"demo-req-5","name":"Sunrise Residency (G+2)","locationNote":"Baner, Pune","areaInputMode":"direct","builtUpAreaPerFloor":1000,"plotArea":1200,"coveragePercent":75,"floors":3,"parkingArea":400,"qualityTier":"standard","cityTier":"tier1","useCustomRatePerSqFt":false,"customRatePerSqFt":2050,"customRates":{},"addOns":{"compoundWallEnabled":true,"compoundWallRft":140,"compoundWallRate":1450,"waterSumpEnabled":true,"waterSumpLitres":8000,"waterSumpRatePerLitre":25,"overheadTankEnabled":true,"overheadTankLitres":2000,"overheadTankRatePerLitre":18,"terraceTilesEnabled":false,"terraceTilesSqFt":900,"terraceTilesRatePerSqFt":95,"borewellEnabled":false,"borewellCost":150000,"septicTankEnabled":false,"septicTankCost":85000,"architectFeePercent":4,"contingencyPercent":5},"updatedAt":"2026-12-09T19:05:26.743Z"},"estimateSnapshot":{"totalBuiltUpArea":3000,"parkingArea":400,"effectiveArea":3240,"boqItems":[{"id":"cement","name":"Cement (50 kg Bags)","category":"civil","unit":"Bags","qtyPerSqFt":0.42,"quantity":1360.8,"defaultRate":459,"appliedRate":459,"isCustomRate":false,"totalCost":624607.2,"description":"For foundation, concrete, brickwork & plastering"},{"id":"steel","name":"TMT Steel","category":"civil","unit":"kg","qtyPerSqFt":4.3,"quantity":13932,"defaultRate":68,"appliedRate":68,"isCustomRate":false,"totalCost":947376,"description":"Steel rods for pillars, beams & roof slabs"},{"id":"sand","name":"Sand","category":"civil","unit":"cft","qtyPerSqFt":1.85,"quantity":5994,"defaultRate":76,"appliedRate":76,"isCustomRate":false,"totalCost":455544,"description":"For concrete mixing & wall plastering"},{"id":"aggregate","name":"Crushed Stone (Jelly)","category":"civil","unit":"cft","qtyPerSqFt":1.35,"quantity":4374,"defaultRate":54,"appliedRate":54,"isCustomRate":false,"totalCost":236196,"description":"For concrete pillars, foundation & roof"},{"id":"bricks","name":"Bricks / Blocks","category":"civil","unit":"Nos","qtyPerSqFt":8.5,"quantity":27540,"defaultRate":12,"appliedRate":12,"isCustomRate":false,"totalCost":330480,"description":"Red bricks or lightweight blocks for walls"},{"id":"waterproofing","name":"Waterproofing & Anti-Termite","category":"civil","unit":"sq. ft.","qtyPerSqFt":1,"quantity":3240,"defaultRate":45,"appliedRate":45,"isCustomRate":false,"totalCost":145800,"description":"Protects foundation, bathrooms & terrace from dampness"},{"id":"flooring","name":"Flooring & Wall Tiles","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1.3,"quantity":4212,"defaultRate":105,"appliedRate":105,"isCustomRate":false,"totalCost":442260,"description":"Room flooring, kitchen & bathroom wall tiles"},{"id":"doors_windows","name":"Doors, Windows & Grills","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1,"quantity":3240,"defaultRate":218,"appliedRate":218,"isCustomRate":false,"totalCost":706320,"description":"Main door, room doors, windows & safety grills"},{"id":"paint","name":"Wall Putty & Paint","category":"finishing","unit":"Litres","qtyPerSqFt":0.18,"quantity":583.1999999999999,"defaultRate":410,"appliedRate":410,"isCustomRate":false,"totalCost":239111.99999999997,"description":"Smooth wall putty, primer, inside & outside paint"},{"id":"kitchen_counter","name":"Kitchen Counter & Railings","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1,"quantity":3240,"defaultRate":95,"appliedRate":95,"isCustomRate":false,"totalCost":307800,"description":"Granite kitchen platform, sink & staircase railings"},{"id":"plumbing","name":"Plumbing & Bathroom Fittings","category":"mep","unit":"sq. ft.","qtyPerSqFt":1,"quantity":3240,"defaultRate":135,"appliedRate":135,"isCustomRate":false,"totalCost":437400,"description":"Water pipes, overhead tank, taps, showers & toilets"},{"id":"electrical","name":"Electrical Wiring & Switches","category":"mep","unit":"sq. ft.","qtyPerSqFt":1,"quantity":3240,"defaultRate":120,"appliedRate":120,"isCustomRate":false,"totalCost":388800,"description":"Copper wiring, safety MCB box & modular switches"},{"id":"civil_labor","name":"Structure & Masonry Labor","category":"labor","unit":"sq. ft.","qtyPerSqFt":1,"quantity":3240,"defaultRate":336,"appliedRate":336,"isCustomRate":false,"totalCost":1088640,"description":"Masons, helpers, steel & concrete workers"},{"id":"finishing_labor","name":"Finishing, Plumbing & Painting Labor","category":"labor","unit":"sq. ft.","qtyPerSqFt":1,"quantity":3240,"defaultRate":196,"appliedRate":196,"isCustomRate":false,"totalCost":635040,"description":"Tile layers, carpenters, plumbers, electricians & painters"}],"categoryTotals":{"civil":2740003.2,"finishing":1695492,"mep":826200,"labor":1723680},"constructionCost":6985375.2,"materialCost":5261695.2,"laborCost":1723680,"addOnsBreakdown":{"compoundWall":203000,"waterSump":200000,"overheadTank":36000,"terraceTiles":0,"borewell":0,"septicTank":0,"totalDirectAddOns":439000},"architectFee":279415.00800000003,"contingencyFee":371218.76,"grandTotal":8075008.968,"effectiveRatePerSqFt":2155.98,"allInRatePerSqFt":2375.002637647059,"estimatedMonths":15,"stages":[{"id":"foundation","stageNumber":1,"name":"Foundation","percentage":14,"startMonth":0,"endMonth":2.1,"durationMonths":2.1,"cost":1130501.2555200001,"cumulativeCost":1130501.2555200001,"milestones":["Excavation & footing"]},{"id":"plinth","stageNumber":2,"name":"Plinth","percentage":10,"startMonth":2.1,"endMonth":3.6,"durationMonths":1.5,"cost":807500.8968000001,"cumulativeCost":1938002.1523200003,"milestones":["Plinth beam & floor base"]},{"id":"superstructure","stageNumber":3,"name":"Structure & Roof","percentage":24,"startMonth":3.6,"endMonth":7.5,"durationMonths":3.9,"cost":1938002.1523199999,"cumulativeCost":3876004.30464,"milestones":["Pillars, beams & roof slabs"]},{"id":"masonry","stageNumber":4,"name":"Walls & Plastering","percentage":16,"startMonth":7.5,"endMonth":10.1,"durationMonths":2.6,"cost":1292001.43488,"cumulativeCost":5168005.73952,"milestones":["Brickwork & plastering"]},{"id":"flooring_joinery","stageNumber":5,"name":"Flooring & Doors","percentage":20,"startMonth":10.1,"endMonth":12.8,"durationMonths":2.7,"cost":1615001.7936000002,"cumulativeCost":6783007.533120001,"milestones":["Tiles, doors & windows"]},{"id":"mep_handover","stageNumber":6,"name":"Painting & Handover","percentage":16,"startMonth":12.8,"endMonth":15,"durationMonths":2.2,"cost":1292001.43488,"cumulativeCost":8075008.968,"milestones":["Paint, fittings & move-in"]}]},"resourceAllocation":{"siteEngineerName":"Priya Nair","siteEngineerPhone":"+91 98456 30918","architectName":"Ar. Meenakshi Iyer","architectPhone":"+91 98452 70114","workersCount":18,"allocatedMaterials":[],"updatedAt":"2026-08-11T19:05:26.743Z"},"stepDates":{"0":{"startDate":"2026-08-11T19:05:26.743Z","endDate":"2026-08-13T19:05:26.743Z"},"1":{"startDate":"2026-08-13T19:05:26.743Z","endDate":"2026-08-18T19:05:26.743Z"},"2":{"startDate":"2026-08-18T19:05:26.743Z","endDate":"2026-08-28T19:05:26.743Z"},"3":{"startDate":"2026-08-28T19:05:26.743Z","endDate":"2026-09-04T19:05:26.743Z"},"4":{"startDate":"2026-09-04T19:05:26.743Z","endDate":"2026-12-21T19:05:26.743Z"},"5":{"startDate":"2026-12-21T19:05:26.743Z"}},"vendors":[{"id":"ven-cement","category":"Cement & Sand","vendorName":"Sri Venkateswara Building Supplies","brands":"UltraTech OPC 53 / River & M-Sand","contactPerson":"Mahesh Reddy","phone":"+91 98450 61201","rating":4.8,"status":"active"},{"id":"ven-steel","category":"Steel","vendorName":"Deccan TMT & Steel Traders","brands":"Tata Tiscon / JSW Fe550D TMT","contactPerson":"Rajesh Agarwal","phone":"+91 98451 77432","rating":4.7,"status":"active"},{"id":"ven-bricks","category":"Bricks & AAC Blocks","vendorName":"Namma EcoBlock & Clay Works","brands":"Renacon AAC Blocks / Wire-cut Bricks","contactPerson":"Prakash Gowda","phone":"+91 97400 88214","rating":4.5,"status":"active"},{"id":"ven-tiles","category":"Tiles & Granite","vendorName":"Kajaria & Somany Tile Studio","brands":"Kajaria Vitrified / Sadarahalli Granite","contactPerson":"Sunita Jain","phone":"+91 98802 33910","rating":4.9,"status":"scheduled"},{"id":"ven-paint","category":"Paint & Putty","vendorName":"Shree Balaji Paints & Hardware","brands":"Asian Paints Royale / Birla White Putty","contactPerson":"Venkat Rao","phone":"+91 99001 52108","rating":4.6,"status":"scheduled"},{"id":"ven-upvc","category":"UPVC Windows","vendorName":"Apex Fenesta UPVC Systems","brands":"Fenesta / Saint-Gobain Toughened Glass","contactPerson":"Deepak Nair","phone":"+91 98454 90233","rating":4.8,"status":"scheduled"},{"id":"ven-doors","category":"Doors & Frames","vendorName":"Royal Teak & Flush Door Mart","brands":"Burma Teak Main Door / WPC & Flush Doors","contactPerson":"Imran Pasha","phone":"+91 96112 44871","rating":4.7,"status":"scheduled"},{"id":"ven-grill","category":"Grill & Fabrication","vendorName":"Metro MS & SS Fabrication Works","brands":"MS Safety Grills / Main Gate / SS Railings","contactPerson":"Santosh Kumar","phone":"+91 97418 65092","rating":4.4,"status":"scheduled"},{"id":"ven-plumbing","category":"Plumbing & Sanitaryware","vendorName":"Cauvery Bath & Pipe World","brands":"Ashirvad CPVC / Jaquar & Hindware","contactPerson":"Harish Shetty","phone":"+91 98456 21804","rating":4.8,"status":"active"},{"id":"ven-electrical","category":"Electrical & Switches","vendorName":"Shakti Electricals & Lighting","brands":"Finolex FRLS Wires / Legrand Modular","contactPerson":"Naveen Kulkarni","phone":"+91 99805 73419","rating":4.7,"status":"active"}]}'::jsonb,
  '2026-08-11T19:05:26.743Z'::timestamptz,
  now()
) on conflict (id) do update set
  reference_code = excluded.reference_code,
  project_name = excluded.project_name,
  customer_name = excluded.customer_name,
  customer_email = excluded.customer_email,
  customer_phone = excluded.customer_phone,
  site_address = excluded.site_address,
  status = excluded.status,
  project_health = excluded.project_health,
  current_step_index = excluded.current_step_index,
  grand_total = excluded.grand_total,
  site_engineer_name = excluded.site_engineer_name,
  architect_name = excluded.architect_name,
  builder_read = excluded.builder_read,
  builder_note = excluded.builder_note,
  payload = excluded.payload,
  updated_at = now();

-- Project: PRJ-2026-4355 - Banyan Courtyard Home (Arvind Subramanian)
insert into public.projects (
  id, reference_code, project_name, customer_name, customer_email, customer_phone,
  site_address, status, project_health, current_step_index, grand_total,
  site_engineer_name, architect_name, builder_read, builder_note,
  payload, created_at, updated_at
) values (
  'demo-req-6',
  'PRJ-2026-4355',
  'Banyan Courtyard Home',
  'Arvind Subramanian',
  'arvind.subramanian@gmail.com',
  '+91 98422 19830',
  'RS Puram, Coimbatore',
  'in_progress',
  'hold',
  6,
  4912074,
  'Ramesh Gowda',
  'Ar. Siddharth Verma',
  true,
  'Temporarily on hold awaiting customer confirmation on window & tile brands.',
  '{"id":"demo-req-6","referenceCode":"PRJ-2026-4355","createdAt":"2026-07-07T19:05:26.744Z","status":"in_progress","projectHealth":"hold","currentStepIndex":6,"builderRead":true,"builderNote":"Temporarily on hold awaiting customer confirmation on window & tile brands.","customer":{"fullName":"Arvind Subramanian","email":"arvind.subramanian@gmail.com","phone":"+91 98422 19830","siteAddress":"RS Puram, Coimbatore","preferredStart":"Immediately","notes":"Turnkey construction with regular milestone updates."},"projectSnapshot":{"id":"demo-req-6","name":"Banyan Courtyard Home","locationNote":"RS Puram, Coimbatore","areaInputMode":"direct","builtUpAreaPerFloor":950,"plotArea":1200,"coveragePercent":75,"floors":2,"parkingArea":250,"qualityTier":"standard","cityTier":"tier2","useCustomRatePerSqFt":false,"customRatePerSqFt":2050,"customRates":{},"addOns":{"compoundWallEnabled":true,"compoundWallRft":140,"compoundWallRate":1450,"waterSumpEnabled":true,"waterSumpLitres":8000,"waterSumpRatePerLitre":25,"overheadTankEnabled":true,"overheadTankLitres":2000,"overheadTankRatePerLitre":18,"terraceTilesEnabled":false,"terraceTilesSqFt":900,"terraceTilesRatePerSqFt":95,"borewellEnabled":false,"borewellCost":150000,"septicTankEnabled":false,"septicTankCost":85000,"architectFeePercent":4,"contingencyPercent":5},"updatedAt":"2026-12-09T19:05:26.744Z"},"estimateSnapshot":{"totalBuiltUpArea":1900,"parkingArea":250,"effectiveArea":2050,"boqItems":[{"id":"cement","name":"Cement (50 kg Bags)","category":"civil","unit":"Bags","qtyPerSqFt":0.42,"quantity":861,"defaultRate":410,"appliedRate":410,"isCustomRate":false,"totalCost":353010,"description":"For foundation, concrete, brickwork & plastering"},{"id":"steel","name":"TMT Steel","category":"civil","unit":"kg","qtyPerSqFt":4.05,"quantity":8302.5,"defaultRate":68,"appliedRate":68,"isCustomRate":false,"totalCost":564570,"description":"Steel rods for pillars, beams & roof slabs"},{"id":"sand","name":"Sand","category":"civil","unit":"cft","qtyPerSqFt":1.85,"quantity":3792.5,"defaultRate":68,"appliedRate":68,"isCustomRate":false,"totalCost":257890,"description":"For concrete mixing & wall plastering"},{"id":"aggregate","name":"Crushed Stone (Jelly)","category":"civil","unit":"cft","qtyPerSqFt":1.35,"quantity":2767.5,"defaultRate":48,"appliedRate":48,"isCustomRate":false,"totalCost":132840,"description":"For concrete pillars, foundation & roof"},{"id":"bricks","name":"Bricks / Blocks","category":"civil","unit":"Nos","qtyPerSqFt":8.5,"quantity":17425,"defaultRate":11,"appliedRate":11,"isCustomRate":false,"totalCost":191675,"description":"Red bricks or lightweight blocks for walls"},{"id":"waterproofing","name":"Waterproofing & Anti-Termite","category":"civil","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2050,"defaultRate":40,"appliedRate":40,"isCustomRate":false,"totalCost":82000,"description":"Protects foundation, bathrooms & terrace from dampness"},{"id":"flooring","name":"Flooring & Wall Tiles","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1.3,"quantity":2665,"defaultRate":105,"appliedRate":105,"isCustomRate":false,"totalCost":279825,"description":"Room flooring, kitchen & bathroom wall tiles"},{"id":"doors_windows","name":"Doors, Windows & Grills","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2050,"defaultRate":195,"appliedRate":195,"isCustomRate":false,"totalCost":399750,"description":"Main door, room doors, windows & safety grills"},{"id":"paint","name":"Wall Putty & Paint","category":"finishing","unit":"Litres","qtyPerSqFt":0.18,"quantity":369,"defaultRate":410,"appliedRate":410,"isCustomRate":false,"totalCost":151290,"description":"Smooth wall putty, primer, inside & outside paint"},{"id":"kitchen_counter","name":"Kitchen Counter & Railings","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2050,"defaultRate":85,"appliedRate":85,"isCustomRate":false,"totalCost":174250,"description":"Granite kitchen platform, sink & staircase railings"},{"id":"plumbing","name":"Plumbing & Bathroom Fittings","category":"mep","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2050,"defaultRate":135,"appliedRate":135,"isCustomRate":false,"totalCost":276750,"description":"Water pipes, overhead tank, taps, showers & toilets"},{"id":"electrical","name":"Electrical Wiring & Switches","category":"mep","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2050,"defaultRate":120,"appliedRate":120,"isCustomRate":false,"totalCost":246000,"description":"Copper wiring, safety MCB box & modular switches"},{"id":"civil_labor","name":"Structure & Masonry Labor","category":"labor","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2050,"defaultRate":300,"appliedRate":300,"isCustomRate":false,"totalCost":615000,"description":"Masons, helpers, steel & concrete workers"},{"id":"finishing_labor","name":"Finishing, Plumbing & Painting Labor","category":"labor","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2050,"defaultRate":175,"appliedRate":175,"isCustomRate":false,"totalCost":358750,"description":"Tile layers, carpenters, plumbers, electricians & painters"}],"categoryTotals":{"civil":1581985,"finishing":1005115,"mep":522750,"labor":973750},"constructionCost":4083600,"materialCost":3109850,"laborCost":973750,"addOnsBreakdown":{"compoundWall":203000,"waterSump":200000,"overheadTank":36000,"terraceTiles":0,"borewell":0,"septicTank":0,"totalDirectAddOns":439000},"architectFee":163344,"contingencyFee":226130,"grandTotal":4912074,"effectiveRatePerSqFt":1992,"allInRatePerSqFt":2284.685581395349,"estimatedMonths":11,"stages":[{"id":"foundation","stageNumber":1,"name":"Foundation","percentage":14,"startMonth":0,"endMonth":1.5,"durationMonths":1.5,"cost":687690.36,"cumulativeCost":687690.36,"milestones":["Excavation & footing"]},{"id":"plinth","stageNumber":2,"name":"Plinth","percentage":10,"startMonth":1.5,"endMonth":2.6,"durationMonths":1.1,"cost":491207.4,"cumulativeCost":1178897.76,"milestones":["Plinth beam & floor base"]},{"id":"superstructure","stageNumber":3,"name":"Structure & Roof","percentage":24,"startMonth":2.6,"endMonth":5.5,"durationMonths":2.9,"cost":1178897.76,"cumulativeCost":2357795.52,"milestones":["Pillars, beams & roof slabs"]},{"id":"masonry","stageNumber":4,"name":"Walls & Plastering","percentage":16,"startMonth":5.5,"endMonth":7.4,"durationMonths":1.9,"cost":785931.84,"cumulativeCost":3143727.36,"milestones":["Brickwork & plastering"]},{"id":"flooring_joinery","stageNumber":5,"name":"Flooring & Doors","percentage":20,"startMonth":7.4,"endMonth":9.4,"durationMonths":2,"cost":982414.8,"cumulativeCost":4126142.16,"milestones":["Tiles, doors & windows"]},{"id":"mep_handover","stageNumber":6,"name":"Painting & Handover","percentage":16,"startMonth":9.4,"endMonth":11,"durationMonths":1.6,"cost":785931.84,"cumulativeCost":4912074,"milestones":["Paint, fittings & move-in"]}]},"resourceAllocation":{"siteEngineerName":"Ramesh Gowda","siteEngineerPhone":"+91 96114 77290","architectName":"Ar. Siddharth Verma","architectPhone":"+91 98804 51290","workersCount":12,"allocatedMaterials":[],"updatedAt":"2026-07-07T19:05:26.744Z"},"stepDates":{"0":{"startDate":"2026-07-07T19:05:26.744Z","endDate":"2026-07-09T19:05:26.744Z"},"1":{"startDate":"2026-07-09T19:05:26.744Z","endDate":"2026-07-14T19:05:26.744Z"},"2":{"startDate":"2026-07-14T19:05:26.744Z","endDate":"2026-07-24T19:05:26.744Z"},"3":{"startDate":"2026-07-24T19:05:26.744Z","endDate":"2026-07-31T19:05:26.744Z"},"4":{"startDate":"2026-07-31T19:05:26.744Z","endDate":"2026-10-17T19:05:26.744Z"},"5":{"startDate":"2026-10-17T19:05:26.744Z","endDate":"2027-01-12T19:05:26.744Z"},"6":{"startDate":"2027-01-12T19:05:26.744Z"}},"vendors":[{"id":"ven-cement","category":"Cement & Sand","vendorName":"Sri Venkateswara Building Supplies","brands":"UltraTech OPC 53 / River & M-Sand","contactPerson":"Mahesh Reddy","phone":"+91 98450 61201","rating":4.8,"status":"active"},{"id":"ven-steel","category":"Steel","vendorName":"Deccan TMT & Steel Traders","brands":"Tata Tiscon / JSW Fe550D TMT","contactPerson":"Rajesh Agarwal","phone":"+91 98451 77432","rating":4.7,"status":"completed"},{"id":"ven-bricks","category":"Bricks & AAC Blocks","vendorName":"Namma EcoBlock & Clay Works","brands":"Renacon AAC Blocks / Wire-cut Bricks","contactPerson":"Prakash Gowda","phone":"+91 97400 88214","rating":4.5,"status":"active"},{"id":"ven-tiles","category":"Tiles & Granite","vendorName":"Kajaria & Somany Tile Studio","brands":"Kajaria Vitrified / Sadarahalli Granite","contactPerson":"Sunita Jain","phone":"+91 98802 33910","rating":4.9,"status":"active"},{"id":"ven-paint","category":"Paint & Putty","vendorName":"Shree Balaji Paints & Hardware","brands":"Asian Paints Royale / Birla White Putty","contactPerson":"Venkat Rao","phone":"+91 99001 52108","rating":4.6,"status":"scheduled"},{"id":"ven-upvc","category":"UPVC Windows","vendorName":"Apex Fenesta UPVC Systems","brands":"Fenesta / Saint-Gobain Toughened Glass","contactPerson":"Deepak Nair","phone":"+91 98454 90233","rating":4.8,"status":"active"},{"id":"ven-doors","category":"Doors & Frames","vendorName":"Royal Teak & Flush Door Mart","brands":"Burma Teak Main Door / WPC & Flush Doors","contactPerson":"Imran Pasha","phone":"+91 96112 44871","rating":4.7,"status":"active"},{"id":"ven-grill","category":"Grill & Fabrication","vendorName":"Metro MS & SS Fabrication Works","brands":"MS Safety Grills / Main Gate / SS Railings","contactPerson":"Santosh Kumar","phone":"+91 97418 65092","rating":4.4,"status":"active"},{"id":"ven-plumbing","category":"Plumbing & Sanitaryware","vendorName":"Cauvery Bath & Pipe World","brands":"Ashirvad CPVC / Jaquar & Hindware","contactPerson":"Harish Shetty","phone":"+91 98456 21804","rating":4.8,"status":"active"},{"id":"ven-electrical","category":"Electrical & Switches","vendorName":"Shakti Electricals & Lighting","brands":"Finolex FRLS Wires / Legrand Modular","contactPerson":"Naveen Kulkarni","phone":"+91 99805 73419","rating":4.7,"status":"active"}]}'::jsonb,
  '2026-07-07T19:05:26.744Z'::timestamptz,
  now()
) on conflict (id) do update set
  reference_code = excluded.reference_code,
  project_name = excluded.project_name,
  customer_name = excluded.customer_name,
  customer_email = excluded.customer_email,
  customer_phone = excluded.customer_phone,
  site_address = excluded.site_address,
  status = excluded.status,
  project_health = excluded.project_health,
  current_step_index = excluded.current_step_index,
  grand_total = excluded.grand_total,
  site_engineer_name = excluded.site_engineer_name,
  architect_name = excluded.architect_name,
  builder_read = excluded.builder_read,
  builder_note = excluded.builder_note,
  payload = excluded.payload,
  updated_at = now();

-- Project: PRJ-2026-4391 - Oakwood Terrace Home (Meera Joshi)
insert into public.projects (
  id, reference_code, project_name, customer_name, customer_email, customer_phone,
  site_address, status, project_health, current_step_index, grand_total,
  site_engineer_name, architect_name, builder_read, builder_note,
  payload, created_at, updated_at
) values (
  'demo-req-7',
  'PRJ-2026-4391',
  'Oakwood Terrace Home',
  'Meera Joshi',
  'meera.joshi@gmail.com',
  '+91 98455 82911',
  'HSR Layout, Bengaluru',
  'in_progress',
  'active',
  3,
  7988642,
  'Ananya Deshmukh',
  'Ar. Siddharth Verma',
  true,
  'Site engineer & crew assigned; initial cement and steel delivered to plot.',
  '{"id":"demo-req-7","referenceCode":"PRJ-2026-4391","createdAt":"2026-11-25T19:05:26.744Z","status":"in_progress","projectHealth":"active","currentStepIndex":3,"builderRead":true,"builderNote":"Site engineer & crew assigned; initial cement and steel delivered to plot.","customer":{"fullName":"Meera Joshi","email":"meera.joshi@gmail.com","phone":"+91 98455 82911","siteAddress":"HSR Layout, Bengaluru","preferredStart":"Immediately","notes":"Turnkey construction with regular milestone updates."},"projectSnapshot":{"id":"demo-req-7","name":"Oakwood Terrace Home","locationNote":"HSR Layout, Bengaluru","areaInputMode":"direct","builtUpAreaPerFloor":1200,"plotArea":1200,"coveragePercent":75,"floors":2,"parkingArea":250,"qualityTier":"premium","cityTier":"tier1","useCustomRatePerSqFt":false,"customRatePerSqFt":2050,"customRates":{},"addOns":{"compoundWallEnabled":true,"compoundWallRft":140,"compoundWallRate":1450,"waterSumpEnabled":true,"waterSumpLitres":8000,"waterSumpRatePerLitre":25,"overheadTankEnabled":true,"overheadTankLitres":2000,"overheadTankRatePerLitre":18,"terraceTilesEnabled":false,"terraceTilesSqFt":900,"terraceTilesRatePerSqFt":95,"borewellEnabled":false,"borewellCost":150000,"septicTankEnabled":false,"septicTankCost":85000,"architectFeePercent":4,"contingencyPercent":5},"updatedAt":"2026-12-09T19:05:26.744Z"},"estimateSnapshot":{"totalBuiltUpArea":2400,"parkingArea":250,"effectiveArea":2550,"boqItems":[{"id":"cement","name":"Cement (50 kg Bags)","category":"civil","unit":"Bags","qtyPerSqFt":0.42,"quantity":1071,"defaultRate":487,"appliedRate":487,"isCustomRate":false,"totalCost":521577,"description":"For foundation, concrete, brickwork & plastering"},{"id":"steel","name":"TMT Steel","category":"civil","unit":"kg","qtyPerSqFt":4.05,"quantity":10327.5,"defaultRate":74,"appliedRate":74,"isCustomRate":false,"totalCost":764235,"description":"Steel rods for pillars, beams & roof slabs"},{"id":"sand","name":"Sand","category":"civil","unit":"cft","qtyPerSqFt":1.85,"quantity":4717.5,"defaultRate":85,"appliedRate":85,"isCustomRate":false,"totalCost":400987.5,"description":"For concrete mixing & wall plastering"},{"id":"aggregate","name":"Crushed Stone (Jelly)","category":"civil","unit":"cft","qtyPerSqFt":1.35,"quantity":3442.5,"defaultRate":60,"appliedRate":60,"isCustomRate":false,"totalCost":206550,"description":"For concrete pillars, foundation & roof"},{"id":"bricks","name":"Bricks / Blocks","category":"civil","unit":"Nos","qtyPerSqFt":8.5,"quantity":21675,"defaultRate":15,"appliedRate":15,"isCustomRate":false,"totalCost":325125,"description":"Red bricks or lightweight blocks for walls"},{"id":"waterproofing","name":"Waterproofing & Anti-Termite","category":"civil","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2550,"defaultRate":67,"appliedRate":67,"isCustomRate":false,"totalCost":170850,"description":"Protects foundation, bathrooms & terrace from dampness"},{"id":"flooring","name":"Flooring & Wall Tiles","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1.3,"quantity":3315,"defaultRate":165,"appliedRate":165,"isCustomRate":false,"totalCost":546975,"description":"Room flooring, kitchen & bathroom wall tiles"},{"id":"doors_windows","name":"Doors, Windows & Grills","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2550,"defaultRate":308,"appliedRate":308,"isCustomRate":false,"totalCost":785400,"description":"Main door, room doors, windows & safety grills"},{"id":"paint","name":"Wall Putty & Paint","category":"finishing","unit":"Litres","qtyPerSqFt":0.18,"quantity":459,"defaultRate":560,"appliedRate":560,"isCustomRate":false,"totalCost":257040,"description":"Smooth wall putty, primer, inside & outside paint"},{"id":"kitchen_counter","name":"Kitchen Counter & Railings","category":"finishing","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2550,"defaultRate":151,"appliedRate":151,"isCustomRate":false,"totalCost":385050,"description":"Granite kitchen platform, sink & staircase railings"},{"id":"plumbing","name":"Plumbing & Bathroom Fittings","category":"mep","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2550,"defaultRate":195,"appliedRate":195,"isCustomRate":false,"totalCost":497250,"description":"Water pipes, overhead tank, taps, showers & toilets"},{"id":"electrical","name":"Electrical Wiring & Switches","category":"mep","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2550,"defaultRate":175,"appliedRate":175,"isCustomRate":false,"totalCost":446250,"description":"Copper wiring, safety MCB box & modular switches"},{"id":"civil_labor","name":"Structure & Masonry Labor","category":"labor","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2550,"defaultRate":381,"appliedRate":381,"isCustomRate":false,"totalCost":971550,"description":"Masons, helpers, steel & concrete workers"},{"id":"finishing_labor","name":"Finishing, Plumbing & Painting Labor","category":"labor","unit":"sq. ft.","qtyPerSqFt":1,"quantity":2550,"defaultRate":246,"appliedRate":246,"isCustomRate":false,"totalCost":627300,"description":"Tile layers, carpenters, plumbers, electricians & painters"}],"categoryTotals":{"civil":2389324.5,"finishing":1974465,"mep":943500,"labor":1598850},"constructionCost":6906139.5,"materialCost":5307289.5,"laborCost":1598850,"addOnsBreakdown":{"compoundWall":203000,"waterSump":200000,"overheadTank":36000,"terraceTiles":0,"borewell":0,"septicTank":0,"totalDirectAddOns":439000},"architectFee":276245.58,"contingencyFee":367256.975,"grandTotal":7988642.055,"effectiveRatePerSqFt":2708.29,"allInRatePerSqFt":3014.5819075471695,"estimatedMonths":12,"stages":[{"id":"foundation","stageNumber":1,"name":"Foundation","percentage":14,"startMonth":0,"endMonth":1.7,"durationMonths":1.7,"cost":1118409.8876999998,"cumulativeCost":1118409.8876999998,"milestones":["Excavation & footing"]},{"id":"plinth","stageNumber":2,"name":"Plinth","percentage":10,"startMonth":1.7,"endMonth":2.9,"durationMonths":1.2,"cost":798864.2054999999,"cumulativeCost":1917274.0931999998,"milestones":["Plinth beam & floor base"]},{"id":"superstructure","stageNumber":3,"name":"Structure & Roof","percentage":24,"startMonth":2.9,"endMonth":6,"durationMonths":3.1,"cost":1917274.0932,"cumulativeCost":3834548.1864,"milestones":["Pillars, beams & roof slabs"]},{"id":"masonry","stageNumber":4,"name":"Walls & Plastering","percentage":16,"startMonth":6,"endMonth":8,"durationMonths":2,"cost":1278182.7288,"cumulativeCost":5112730.9152,"milestones":["Brickwork & plastering"]},{"id":"flooring_joinery","stageNumber":5,"name":"Flooring & Doors","percentage":20,"startMonth":8,"endMonth":10.2,"durationMonths":2.2,"cost":1597728.4109999998,"cumulativeCost":6710459.326199999,"milestones":["Tiles, doors & windows"]},{"id":"mep_handover","stageNumber":6,"name":"Painting & Handover","percentage":16,"startMonth":10.2,"endMonth":12,"durationMonths":1.8,"cost":1278182.7288,"cumulativeCost":7988642.054999999,"milestones":["Paint, fittings & move-in"]}]},"resourceAllocation":{"siteEngineerName":"Ananya Deshmukh","siteEngineerPhone":"+91 98801 44512","architectName":"Ar. Siddharth Verma","architectPhone":"+91 98804 51290","workersCount":12,"allocatedMaterials":[],"updatedAt":"2026-11-25T19:05:26.744Z"},"stepDates":{"0":{"startDate":"2026-11-25T19:05:26.744Z","endDate":"2026-11-27T19:05:26.744Z"},"1":{"startDate":"2026-11-27T19:05:26.744Z","endDate":"2026-12-02T19:05:26.744Z"},"2":{"startDate":"2026-12-02T19:05:26.744Z","endDate":"2026-12-12T19:05:26.744Z"},"3":{"startDate":"2026-12-12T19:05:26.744Z"}},"vendors":[{"id":"ven-cement","category":"Cement & Sand","vendorName":"Sri Venkateswara Building Supplies","brands":"UltraTech OPC 53 / River & M-Sand","contactPerson":"Mahesh Reddy","phone":"+91 98450 61201","rating":4.8,"status":"active"},{"id":"ven-steel","category":"Steel","vendorName":"Deccan TMT & Steel Traders","brands":"Tata Tiscon / JSW Fe550D TMT","contactPerson":"Rajesh Agarwal","phone":"+91 98451 77432","rating":4.7,"status":"active"},{"id":"ven-bricks","category":"Bricks & AAC Blocks","vendorName":"Namma EcoBlock & Clay Works","brands":"Renacon AAC Blocks / Wire-cut Bricks","contactPerson":"Prakash Gowda","phone":"+91 97400 88214","rating":4.5,"status":"scheduled"},{"id":"ven-tiles","category":"Tiles & Granite","vendorName":"Kajaria & Somany Tile Studio","brands":"Kajaria Vitrified / Sadarahalli Granite","contactPerson":"Sunita Jain","phone":"+91 98802 33910","rating":4.9,"status":"scheduled"},{"id":"ven-paint","category":"Paint & Putty","vendorName":"Shree Balaji Paints & Hardware","brands":"Asian Paints Royale / Birla White Putty","contactPerson":"Venkat Rao","phone":"+91 99001 52108","rating":4.6,"status":"scheduled"},{"id":"ven-upvc","category":"UPVC Windows","vendorName":"Apex Fenesta UPVC Systems","brands":"Fenesta / Saint-Gobain Toughened Glass","contactPerson":"Deepak Nair","phone":"+91 98454 90233","rating":4.8,"status":"scheduled"},{"id":"ven-doors","category":"Doors & Frames","vendorName":"Royal Teak & Flush Door Mart","brands":"Burma Teak Main Door / WPC & Flush Doors","contactPerson":"Imran Pasha","phone":"+91 96112 44871","rating":4.7,"status":"scheduled"},{"id":"ven-grill","category":"Grill & Fabrication","vendorName":"Metro MS & SS Fabrication Works","brands":"MS Safety Grills / Main Gate / SS Railings","contactPerson":"Santosh Kumar","phone":"+91 97418 65092","rating":4.4,"status":"scheduled"},{"id":"ven-plumbing","category":"Plumbing & Sanitaryware","vendorName":"Cauvery Bath & Pipe World","brands":"Ashirvad CPVC / Jaquar & Hindware","contactPerson":"Harish Shetty","phone":"+91 98456 21804","rating":4.8,"status":"scheduled"},{"id":"ven-electrical","category":"Electrical & Switches","vendorName":"Shakti Electricals & Lighting","brands":"Finolex FRLS Wires / Legrand Modular","contactPerson":"Naveen Kulkarni","phone":"+91 99805 73419","rating":4.7,"status":"scheduled"}]}'::jsonb,
  '2026-11-25T19:05:26.744Z'::timestamptz,
  now()
) on conflict (id) do update set
  reference_code = excluded.reference_code,
  project_name = excluded.project_name,
  customer_name = excluded.customer_name,
  customer_email = excluded.customer_email,
  customer_phone = excluded.customer_phone,
  site_address = excluded.site_address,
  status = excluded.status,
  project_health = excluded.project_health,
  current_step_index = excluded.current_step_index,
  grand_total = excluded.grand_total,
  site_engineer_name = excluded.site_engineer_name,
  architect_name = excluded.architect_name,
  builder_read = excluded.builder_read,
  builder_note = excluded.builder_note,
  payload = excluded.payload,
  updated_at = now();

-- ============================================================
-- 2. INSERT 18 PAYMENT REQUESTS
-- ============================================================

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-1-pay-1',
  'demo-req-1',
  'PRJ-2026-4102',
  'Greenview Villa (G+1)',
  'Vikram Menon',
  'vikram.menon@gmail.com',
  'Booking & Mobilization Advance',
  NULL,
  905138,
  'completed',
  NULL,
  NULL,
  '2026-06-25T19:05:26.742Z'::timestamptz,
  '2026-06-27T19:05:26.742Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-1-pay-2',
  'demo-req-1',
  'PRJ-2026-4102',
  'Greenview Villa (G+1)',
  'Vikram Menon',
  'vikram.menon@gmail.com',
  'Foundation & Plinth Stage Milestone',
  NULL,
  1810275,
  'completed',
  NULL,
  NULL,
  '2026-07-15T19:05:26.742Z'::timestamptz,
  '2026-07-18T19:05:26.742Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-1-pay-3',
  'demo-req-1',
  'PRJ-2026-4102',
  'Greenview Villa (G+1)',
  'Vikram Menon',
  'vikram.menon@gmail.com',
  'Structure & Roof Slab Casting Milestone',
  NULL,
  2172330,
  'completed',
  NULL,
  NULL,
  '2026-09-27T19:05:26.742Z'::timestamptz,
  '2026-10-01T19:05:26.742Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-2-pay-pending',
  'demo-req-2',
  'PRJ-2026-4189',
  'Lakshmi Nivas (G+1)',
  'Srinivas Rao',
  'srinivas.rao@gmail.com',
  'Structure & Roof Slab Casting Milestone',
  NULL,
  950392,
  'pending',
  NULL,
  NULL,
  '2026-12-06T19:05:26.743Z'::timestamptz,
  NULL
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-2-pay-1',
  'demo-req-2',
  'PRJ-2026-4189',
  'Lakshmi Nivas (G+1)',
  'Srinivas Rao',
  'srinivas.rao@gmail.com',
  'Booking & Mobilization Advance',
  NULL,
  593995,
  'completed',
  NULL,
  NULL,
  '2026-09-23T19:05:26.743Z'::timestamptz,
  '2026-09-25T19:05:26.743Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-2-pay-2',
  'demo-req-2',
  'PRJ-2026-4189',
  'Lakshmi Nivas (G+1)',
  'Srinivas Rao',
  'srinivas.rao@gmail.com',
  'Foundation & Plinth Stage Milestone',
  NULL,
  1187989,
  'completed',
  NULL,
  NULL,
  '2026-10-13T19:05:26.743Z'::timestamptz,
  '2026-10-16T19:05:26.743Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-3-pay-1',
  'demo-req-3',
  'PRJ-2026-4215',
  'Palm Grove Duplex',
  'Deepak Nair',
  'deepak.nair@gmail.com',
  'Booking & Mobilization Advance',
  NULL,
  782734,
  'completed',
  NULL,
  NULL,
  '2026-05-01T19:05:26.743Z'::timestamptz,
  '2026-05-03T19:05:26.743Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-3-pay-2',
  'demo-req-3',
  'PRJ-2026-4215',
  'Palm Grove Duplex',
  'Deepak Nair',
  'deepak.nair@gmail.com',
  'Foundation & Plinth Stage Milestone',
  NULL,
  1565468,
  'completed',
  NULL,
  NULL,
  '2026-05-21T19:05:26.743Z'::timestamptz,
  '2026-05-24T19:05:26.743Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-3-pay-3',
  'demo-req-3',
  'PRJ-2026-4215',
  'Palm Grove Duplex',
  'Deepak Nair',
  'deepak.nair@gmail.com',
  'Structure & Roof Slab Casting Milestone',
  NULL,
  1878562,
  'completed',
  NULL,
  NULL,
  '2026-08-03T19:05:26.743Z'::timestamptz,
  '2026-08-07T19:05:26.743Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-4-pay-pending',
  'demo-req-4',
  'PRJ-2026-4290',
  'Shanti Nilayam (G+0)',
  'Kavitha Sharma',
  'kavitha.sharma@gmail.com',
  'Foundation & Plinth Stage Milestone',
  NULL,
  421089,
  'pending',
  NULL,
  NULL,
  '2026-12-06T19:05:26.743Z'::timestamptz,
  NULL
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-4-pay-1',
  'demo-req-4',
  'PRJ-2026-4290',
  'Shanti Nilayam (G+0)',
  'Kavitha Sharma',
  'kavitha.sharma@gmail.com',
  'Booking & Mobilization Advance',
  NULL,
  263181,
  'completed',
  NULL,
  NULL,
  '2026-11-27T19:05:26.743Z'::timestamptz,
  '2026-11-29T19:05:26.743Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-5-pay-1',
  'demo-req-5',
  'PRJ-2026-4318',
  'Sunrise Residency (G+2)',
  'Nikhil Kulkarni',
  'nikhil.kulkarni@gmail.com',
  'Booking & Mobilization Advance',
  NULL,
  807501,
  'completed',
  NULL,
  NULL,
  '2026-08-19T19:05:26.743Z'::timestamptz,
  '2026-08-21T19:05:26.743Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-5-pay-2',
  'demo-req-5',
  'PRJ-2026-4318',
  'Sunrise Residency (G+2)',
  'Nikhil Kulkarni',
  'nikhil.kulkarni@gmail.com',
  'Foundation & Plinth Stage Milestone',
  NULL,
  1615002,
  'completed',
  NULL,
  NULL,
  '2026-09-08T19:05:26.743Z'::timestamptz,
  '2026-09-11T19:05:26.743Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-6-pay-withdrawn',
  'demo-req-6',
  'PRJ-2026-4355',
  'Banyan Courtyard Home',
  'Arvind Subramanian',
  'arvind.subramanian@gmail.com',
  'Flooring, Doors & Windows Milestone',
  'Revised after customer paused tile selection',
  736811,
  'withdrawn',
  NULL,
  NULL,
  '2026-12-03T19:05:26.744Z'::timestamptz,
  NULL
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-6-pay-1',
  'demo-req-6',
  'PRJ-2026-4355',
  'Banyan Courtyard Home',
  'Arvind Subramanian',
  'arvind.subramanian@gmail.com',
  'Booking & Mobilization Advance',
  NULL,
  491207,
  'completed',
  NULL,
  NULL,
  '2026-07-15T19:05:26.744Z'::timestamptz,
  '2026-07-17T19:05:26.744Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-6-pay-2',
  'demo-req-6',
  'PRJ-2026-4355',
  'Banyan Courtyard Home',
  'Arvind Subramanian',
  'arvind.subramanian@gmail.com',
  'Foundation & Plinth Stage Milestone',
  NULL,
  982415,
  'completed',
  NULL,
  NULL,
  '2026-08-04T19:05:26.744Z'::timestamptz,
  '2026-08-07T19:05:26.744Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-6-pay-3',
  'demo-req-6',
  'PRJ-2026-4355',
  'Banyan Courtyard Home',
  'Arvind Subramanian',
  'arvind.subramanian@gmail.com',
  'Structure & Roof Slab Casting Milestone',
  NULL,
  1178898,
  'completed',
  NULL,
  NULL,
  '2026-10-17T19:05:26.744Z'::timestamptz,
  '2026-10-21T19:05:26.744Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;

insert into public.payment_requests (
  id, project_id, reference_code, project_name, customer_name,
  email, reason, note, amount, status,
  payment_method, payment_reference, sent_at, paid_at
) values (
  'demo-req-7-pay-1',
  'demo-req-7',
  'PRJ-2026-4391',
  'Oakwood Terrace Home',
  'Meera Joshi',
  'meera.joshi@gmail.com',
  'Booking & Mobilization Advance',
  NULL,
  798864,
  'completed',
  NULL,
  NULL,
  '2026-12-03T19:05:26.744Z'::timestamptz,
  '2026-12-05T19:05:26.744Z'::timestamptz
) on conflict (id) do update set
  amount = excluded.amount,
  reason = excluded.reason,
  note = excluded.note,
  status = excluded.status,
  payment_method = excluded.payment_method,
  payment_reference = excluded.payment_reference,
  sent_at = excluded.sent_at,
  paid_at = excluded.paid_at;
