-- Distributori che il Ministero mette alle coordinate di un altro con un indirizzo diverso: al massimo uno dei due è
-- davvero lì. Non stanno sulla mappa e non si segnalano finché la fonte non li corregge; la ricerca li trova.
-- Lo calcola posizioni.ts a ogni avvio dell'API e a ogni aggiornamento dei distributori. Nessun dato personale.
alter table punti add column posizione_incerta boolean not null default false;
comment on column punti.posizione_incerta is 'Coordinate uguali (entro 5 m) a quelle di un altro distributore con un indirizzo diverso (posizioni.ts)';
