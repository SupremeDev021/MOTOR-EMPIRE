-- Deterministic, original 100-model catalog. No third-party vehicle data.
insert into public.vehicle_models(id,brand,name,category,reference_cents,attributes)
select 'm'||(b.n*10+m.n),b.brand,m.name||' '||(b.n+1),m.category,
 (18000+m.n*m.n*6500+b.n*2100)::bigint*100,
 jsonb_build_object('power',75+m.n*40+b.n*3,'fuel',case when m.n%3=0 then 'Flex' else 'Gasolina' end,'image','/cars/'||(m.n%3)||'.svg')
from (values (0,'Aurora'),(1,'Vértice'),(2,'Nômade'),(3,'Altiva'),(4,'Ímpeto'),(5,'Soberana'),(6,'Brava'),(7,'Orion'),(8,'Lúmen'),(9,'Ápice')) b(n,brand)
cross join (values (0,'Unoa','Popular'),(1,'Vento','Hatchback'),(2,'Arco','Sedã'),(3,'Serra','SUV'),(4,'Atlas','Picape'),(5,'Traço','Utilitário'),(6,'Sprint','Esportivo'),(7,'Sólis','Luxo'),(8,'Legado','Clássico'),(9,'Éter','Superesportivo')) m(n,name,category)
on conflict(id) do nothing;
-- No public multiplayer listings until persistent sale/repair/auction settlement exists.
