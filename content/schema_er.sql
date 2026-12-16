-- =====================================================================
-- PROJECT LUCID — 07: database ristrutturato secondo lo schema ER della scuola
-- Migrazione: 20261214120000_schema_er.sql
-- Modello di riferimento: Docs/school/project-lucid.erschema (Docs/ER.md).
--
-- Cosa cambia (le migrazioni 01-06 non sono modificate):
--   profiles + player_stats      -> utente  (+ vista statistiche, i contatori sono calcolati)
--   achievements                 -> trofeo
--   player_achievements          -> ottiene
--   leaderboard                  -> classifica (CLASSIFICA + ENTRA, cardinalita' (1,1))
--   (nuova)                      -> impostazione, modifica
--   game_sessions                -> partita
--   checkpoints                  -> checkpoint
--   session_checkpoints          -> attraversa
--   collectibles                 -> collezionabile
--   player_collectibles          -> raccoglie
--   cloud_saves                  -> salvataggio
--   game_rules, server_settings  -> eliminate come tabelle: i valori diventano le
--                                   funzioni private.regole_difficolta() e private.cooldown_nickname()
--                                   (creati leggendo i valori GIA' presenti, quindi non cambiano).
-- Email e password restano in auth.users (Supabase Auth): utente.id = auth.users.id.
-- La password non e' mai salvata in chiaro (hash bcrypt gestito da Supabase Auth).
--
-- I dati esistenti vengono copiati prima di eliminare le vecchie tabelle.
-- NOTA (stato finale per il sito): GIOCA N:M di 20261215120000_gioca_nm.sql e' gia' incorporata piu' sotto.
-- Le RPC mantengono nome, parametri e chiavi della risposta (il client Unity cambia
-- solo dove legge direttamente le tabelle); novita': save_settings.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Funzioni vecchie (firme o tipi di ritorno cambiano / dipendono dalle vecchie tabelle)
-- ---------------------------------------------------------------------
drop function if exists public.start_game_session(text);
drop function if exists public.end_game_session(uuid, text, int, int, int, int, text);
drop function if exists public.record_checkpoint(uuid, text);
drop function if exists public.unlock_achievement(text, uuid);
drop function if exists public.record_collectible(text, uuid);
drop function if exists public.get_leaderboard(text, text, text, int);
drop function if exists public.get_my_rank(text, text, text);
drop function if exists public.is_username_available(text);
drop function if exists public.change_username(text);
drop function if exists public.upsert_cloud_save(text, int, text, text, double precision, bigint, jsonb);
drop function if exists public.get_cloud_saves();
drop function if exists public.delete_cloud_save(text);
drop function if exists private.leaderboard_ranked(text, text, text);
drop function if exists private.assert_leaderboard_args(text, text, text);

-- ---------------------------------------------------------------------
-- 2. Regole del server come funzioni (valori letti dalle tabelle che spariscono)
-- ---------------------------------------------------------------------
do $do$
declare
  v_values   text;
  v_cooldown int;
begin
  select string_agg(format('(%L, %s, %s, %s, %s::numeric, %s)',
                           g.difficulty, g.min_completion_seconds, g.max_chapter, g.base_score,
                           g.score_multiplier, g.min_checkpoint_gap_seconds),
                    ', ' order by g.difficulty)
    into v_values
    from public.game_rules g;

  execute format($f$
    create function private.regole_difficolta(p_difficolta text)
    returns table (difficolta text, min_secondi int, max_capitolo int, punteggio_base int,
                   moltiplicatore numeric, intervallo_checkpoint int)
    language sql
    immutable
    set search_path = ''
    as $b$
      select r.* from (values %s) as r (difficolta, min_secondi, max_capitolo, punteggio_base, moltiplicatore, intervallo_checkpoint)
       where r.difficolta = p_difficolta
    $b$
  $f$, v_values);

  select coalesce(s.username_change_cooldown_seconds, 604800) into v_cooldown
    from public.server_settings s where s.id;
  execute format($f$
    create function private.cooldown_nickname()
    returns int
    language sql
    immutable
    set search_path = ''
    as 'select %s'
  $f$, coalesce(v_cooldown, 604800));
end
$do$;

comment on function private.regole_difficolta(text) is
  'Regole di plausibilita'' per difficolta'' (tempo minimo, ultimo capitolo, punteggio, intervallo tra checkpoint). Sostituisce la tabella game_rules.';
comment on function private.cooldown_nickname() is 'Secondi minimi tra due cambi di nickname (default 7 giorni). Sostituisce server_settings.';

-- Punteggio: derivato da difficolta'' e tempo, non memorizzato.
create function private.punteggio(p_difficolta text, p_tempo int)
returns int
language sql
stable
set search_path = ''
as $$
  select round(greatest(0, r.punteggio_base - p_tempo) * r.moltiplicatore)::int
    from private.regole_difficolta(p_difficolta) r;
$$;
comment on function private.punteggio(text, int) is 'Punteggio = max(0, base - tempo) * moltiplicatore della difficolta''. Attributo derivato di CLASSIFICA.';

-- ---------------------------------------------------------------------
-- 3. Nuove tabelle (ordine: prima i cataloghi, poi chi li referenzia)
-- ---------------------------------------------------------------------

-- CHECKPOINT (aggiunta al modello: serve a validare il percorso di una partita completata)
create table public.checkpoint (
  id            text primary key
                  constraint checkpoint_id_format check (id ~ '^CP_CH[1-6]_[0-9]{2}$'),
  capitolo      smallint not null check (capitolo between 1 and 6),
  sequenza      smallint not null check (sequenza between 1 and 99),
  obbligatorio  boolean  not null default true,
  descrizione   text     not null check (char_length(descrizione) between 1 and 128),
  constraint checkpoint_capitolo_sequenza_uq unique (capitolo, sequenza)
);
comment on table  public.checkpoint is 'Catalogo dei checkpoint per capitolo (id = checkpointId del CheckpointTrigger in Unity). Entita'' CHECKPOINT (aggiunta al modello).';
comment on column public.checkpoint.obbligatorio is 'true = serve per far entrare in classifica una partita completata.';

-- USER (email e password sono in auth.users)
create table public.utente (
  id                      uuid primary key references auth.users (id) on delete cascade,
  nickname                text not null
                            constraint utente_nickname_format check (nickname ~ '^[A-Za-z0-9_]{3,20}$'),
  avatar_id               text not null default 'default'
                            constraint utente_avatar_format check (avatar_id ~ '^[a-z0-9_]{1,32}$'),
  tempo_di_gioco          bigint not null default 0 check (tempo_di_gioco >= 0),
  checkpoint_id           text references public.checkpoint (id) on update cascade on delete set null,
  data_registrazione      timestamptz not null default now(),
  ultimo_cambio_nickname  timestamptz
);
create unique index utente_nickname_lower_uq on public.utente (lower(nickname));
create index utente_checkpoint_idx on public.utente (checkpoint_id);
comment on table  public.utente is 'Entita'' USER. id = auth.users.id: email e password sono gestite da Supabase Auth (password mai in chiaro). Creato dal trigger on_auth_user_created.';
comment on column public.utente.nickname               is 'Nome visibile in classifica: 3-20 caratteri [A-Za-z0-9_], unico senza distinzione maiuscole/minuscole.';
comment on column public.utente.avatar_id              is 'Chiave dell''avatar nel client.';
comment on column public.utente.tempo_di_gioco         is 'Secondi totali giocati (somma delle partite chiuse, max 6 h per partita).';
comment on column public.utente.checkpoint_id          is 'Ultimo checkpoint registrato dal giocatore (FK verso checkpoint).';
comment on column public.utente.data_registrazione     is 'Aggiunta al modello: data di iscrizione mostrata nel profilo.';
comment on column public.utente.ultimo_cambio_nickname is 'Aggiunta al modello: serve all''intervallo minimo tra due cambi di nickname.';

-- TROFEO (task = id del trofeo = ID dello ScriptableObject in Unity)
create table public.trofeo (
  task                    text primary key check (task ~ '^[A-Z_]{3,32}$'),
  nome                    text not null check (char_length(nome) between 1 and 64),
  rank                    text not null check (rank in ('common', 'rare', 'epic', 'legendary')),
  descrizione             text not null check (char_length(descrizione) between 1 and 256),
  punti                   int  not null check (punti between 0 and 1000),
  nascosto                boolean not null default false,
  sbloccabile_dal_client  boolean not null default false
);
comment on table  public.trofeo is 'Entita'' TROFEO. Catalogo in sola lettura per i client.';
comment on column public.trofeo.rank                   is 'Rarita'': common, rare, epic, legendary.';
comment on column public.trofeo.sbloccabile_dal_client is 'Aggiunta al modello: true = sbloccabile con unlock_achievement; false = assegnato solo dal server a fine partita.';

-- OTTIENE (USER N:N TROFEO)
create table public.ottiene (
  utente_id    uuid not null references public.utente (id) on delete cascade,
  trofeo_task  text not null references public.trofeo (task) on update cascade on delete restrict,
  data         timestamptz not null default now(),
  constraint ottiene_pk primary key (utente_id, trofeo_task)
);
create index ottiene_trofeo_idx on public.ottiene (trofeo_task);
comment on table public.ottiene is 'Relazione OTTIENE: trofei sbloccati. La chiave (utente, trofeo) rende lo sblocco idempotente. Il limite (0,20) del modello e'' documentato in Docs/ER.md e non e'' imposto dal database.';

-- PARTITA (aggiunta al modello: una riga per partita, base di classifica, statistiche e anti-cheat)
create table public.partita (
  id            uuid primary key default gen_random_uuid(),
  difficolta    text not null check (difficolta in ('easy', 'normal', 'hard')),
  stato         text not null default 'open'
                  check (stato in ('open', 'completed', 'died', 'abandoned')),
  inizio        timestamptz not null default now(),
  fine          timestamptz,
  durata        int      check (durata >= 0),
  durata_client int      check (durata_client >= 0),
  capitolo      smallint not null default 1 check (capitolo between 1 and 6),
  finale        text     check (finale in ('escape', 'containment', 'lucid', 'secret')),
  morti         int      not null default 0 check (morti between 0 and 999),
  mostri        int      not null default 0 check (mostri >= 0),
  constraint partita_chiusa_coerente check ((stato = 'open') = (fine is null)),
  constraint partita_finale_solo_se_completata check (finale is null or stato = 'completed'),
  constraint partita_fine_dopo_inizio check (fine is null or fine >= inizio)
);
create index partita_inizio_idx on public.partita (inizio desc);
comment on table  public.partita is 'Entita'' PARTITA (aggiunta al modello). Il giocatore e'' nella relazione GIOCA (tabella gioca). Aperta da start_game_session, chiusa una sola volta da end_game_session.';
comment on column public.partita.durata        is 'Durata calcolata dal SERVER: fine - inizio.';
comment on column public.partita.durata_client is 'Durata dichiarata dal client, conservata per il controllo di coerenza.';

-- GIOCA (USER N:M PARTITA): tabella ponte aggiunta dalla migrazione 20261215120000_gioca_nm.sql.
-- STATO FINALE: questo file e' la 20261214120000_schema_er.sql con le modifiche della gioca_nm gia' applicate
-- (utente_id tolto da PARTITA, tabella GIOCA aggiunta, RLS attiva) per mostrare le 13 tabelle reali del database live.
create table public.gioca (
  utente_id  uuid not null references public.utente (id)  on delete cascade,
  partita_id uuid not null references public.partita (id) on delete cascade,
  constraint gioca_pk primary key (utente_id, partita_id)
);
create index gioca_partita_idx on public.gioca (partita_id);
comment on table public.gioca is 'Relazione GIOCA (USER (0,N) - PARTITA (0,N)): chi partecipa a una partita. Scritta solo da start_game_session (gioco single player: una riga per partita).';
alter table public.gioca enable row level security;

-- ATTRAVERSA (PARTITA N:N CHECKPOINT)
create table public.attraversa (
  partita_id       uuid not null references public.partita (id) on delete cascade,
  checkpoint_id    text not null references public.checkpoint (id) on update cascade on delete restrict,
  tempo_trascorso  int  not null check (tempo_trascorso >= 0),
  constraint attraversa_pk primary key (partita_id, checkpoint_id)
);
create index attraversa_checkpoint_idx on public.attraversa (checkpoint_id);
comment on table  public.attraversa is 'Relazione ATTRAVERSA (aggiunta al modello): checkpoint raggiunti in una partita. Scritta solo da record_checkpoint.';
comment on column public.attraversa.tempo_trascorso is 'Secondi dall''inizio della partita, misurati dal SERVER.';

-- CLASSIFICA + ENTRA (cardinalita'' (1,1): ogni riga appartiene a un solo utente)
-- Gli attributi derivati posizione, ordine_tempo e ordine_difficolta non sono memorizzati:
-- li calcola private.leaderboard_ranked() (restituiti da get_leaderboard).
create table public.classifica (
  id          bigint generated always as identity primary key,
  utente_id   uuid not null references public.utente (id) on delete cascade,
  data        timestamptz not null default now(),
  difficolta  text not null check (difficolta in ('easy', 'normal', 'hard')),
  tempo       int  not null check (tempo > 0)
);
create index classifica_difficolta_tempo_idx on public.classifica (difficolta, tempo);
create index classifica_data_idx             on public.classifica (data);
create index classifica_utente_idx           on public.classifica (utente_id);
comment on table  public.classifica is 'Entita'' CLASSIFICA unita alla relazione ENTRA (1,1): una riga per partita completata e validata. Scritta SOLO da end_game_session.';
comment on column public.classifica.tempo is 'Durata ufficiale della partita (secondi, misurata dal server).';

-- IMPOSTAZIONE (catalogo) e MODIFICA (USER N:N IMPOSTAZIONE, con valore)
create table public.impostazione (
  id         text primary key check (id ~ '^[a-z0-9_]{3,48}$'),
  categoria  text not null check (categoria in ('audio', 'controlli', 'accessibilita', 'gioco'))
);
comment on table public.impostazione is 'Entita'' IMPOSTAZIONE: catalogo delle impostazioni sincronizzabili (chiavi di SettingsData).';

create table public.modifica (
  utente_id        uuid not null references public.utente (id) on delete cascade,
  impostazione_id  text not null references public.impostazione (id) on update cascade on delete cascade,
  valore           text not null check (char_length(valore) <= 64),
  constraint modifica_pk primary key (utente_id, impostazione_id)
);
create index modifica_impostazione_idx on public.modifica (impostazione_id);
comment on table  public.modifica is 'Relazione MODIFICA: valore scelto dall''utente per un''impostazione. Scritta da save_settings.';
comment on column public.modifica.valore is 'Aggiunta al modello: il valore (testo: numeri con punto decimale, true/false, codice lingua).';

-- COLLEZIONABILE e RACCOGLIE (USER N:N COLLEZIONABILE)
create table public.collezionabile (
  id           text primary key check (id ~ '^[A-Z0-9_]{3,48}$'),
  nome         text not null check (char_length(nome) between 1 and 64),
  descrizione  text not null check (char_length(descrizione) between 1 and 256),
  capitolo     smallint not null check (capitolo between 1 and 6),
  tipo         text not null check (tipo in ('document', 'recording', 'photo', 'secret'))
);
create index collezionabile_capitolo_idx on public.collezionabile (capitolo);
comment on table public.collezionabile is 'Entita'' COLLEZIONABILE (aggiunta al modello): documenti, registrazioni, foto, segreti del gioco.';

create table public.raccoglie (
  utente_id         uuid not null references public.utente (id) on delete cascade,
  collezionabile_id text not null references public.collezionabile (id) on update cascade on delete restrict,
  data              timestamptz not null default now(),
  constraint raccoglie_pk primary key (utente_id, collezionabile_id)
);
create index raccoglie_collezionabile_idx on public.raccoglie (collezionabile_id);
comment on table public.raccoglie is 'Relazione RACCOGLIE (aggiunta al modello). Scritta SOLO da record_collectible.';

-- SALVATAGGIO (aggiunta al modello: salvataggi nel cloud, un utente ha al massimo uno slot auto e uno manual)
create table public.salvataggio (
  id              uuid primary key default gen_random_uuid(),
  utente_id       uuid not null references public.utente (id) on delete cascade,
  slot            text not null
                    constraint salvataggio_slot_check check (slot in ('auto', 'manual')),
  versione        int  not null
                    constraint salvataggio_versione_check check (versione > 0),
  capitolo_id     text constraint salvataggio_capitolo_len check (char_length(capitolo_id) <= 64),
  checkpoint_id   text constraint salvataggio_checkpoint_len check (char_length(checkpoint_id) <= 64),
  tempo_di_gioco  double precision
                    constraint salvataggio_tempo_check check (tempo_di_gioco >= 0 and tempo_di_gioco <= 3153600000),
  salvato_il_ms   bigint not null
                    constraint salvataggio_salvato_check check (salvato_il_ms >= 0),
  dati            jsonb  not null
                    constraint salvataggio_dati_oggetto check (jsonb_typeof(dati) = 'object')
                    constraint salvataggio_dati_dimensione check (pg_column_size(dati) <= 262144),
  creato_il       timestamptz not null default now(),
  aggiornato_il   timestamptz not null default now(),
  constraint salvataggio_utente_slot_uq unique (utente_id, slot)
);
comment on table  public.salvataggio is 'Entita'' SALVATAGGIO (aggiunta al modello): progressi nel cloud, uno per utente e slot. Scritta SOLO da upsert_cloud_save.';
comment on column public.salvataggio.salvato_il_ms is 'Istante del salvataggio (ms Unix UTC scritti dal client): serve a scegliere il piu'' recente.';
comment on column public.salvataggio.dati          is 'Contenuto del salvataggio: oggetto JSON, al massimo 262144 byte.';

-- ---------------------------------------------------------------------
-- 4. Copia dei dati esistenti
-- ---------------------------------------------------------------------
insert into public.checkpoint (id, capitolo, sequenza, obbligatorio, descrizione)
select c.id, c.chapter, c.sequence, c.is_required, c.description from public.checkpoints c;

insert into public.utente (id, nickname, avatar_id, tempo_di_gioco, checkpoint_id, data_registrazione, ultimo_cambio_nickname)
select p.id, p.username, p.avatar_id, coalesce(ps.total_playtime_seconds, 0),
       (select sc.checkpoint_id from public.session_checkpoints sc
         where sc.user_id = p.id order by sc.recorded_at desc limit 1),
       p.created_at, p.username_changed_at
  from public.profiles p
  left join public.player_stats ps on ps.user_id = p.id;

insert into public.trofeo (task, nome, rank, descrizione, punti, nascosto, sbloccabile_dal_client)
select a.id, a.name, a.rarity, a.description, a.points, a.is_hidden, a.client_unlockable from public.achievements a;

insert into public.ottiene (utente_id, trofeo_task, data)
select pa.user_id, pa.achievement_id, pa.unlocked_at from public.player_achievements pa;

-- STORICO (migrazione 20261214): copia dati dalle vecchie tabelle, quando partita aveva ancora utente_id;
-- la colonna e' stata poi sostituita dalla tabella ponte gioca (migrazione 20261215120000).
insert into public.partita (id, utente_id, difficolta, stato, inizio, fine, durata, durata_client, capitolo, finale, morti)
select g.id, g.user_id, g.difficulty, g.status, g.started_at, g.ended_at, g.duration_seconds,
       g.client_reported_seconds, g.chapter_reached, g.ending_unlocked, g.deaths
  from public.game_sessions g;

-- I mostri incontrati erano solo un contatore per utente: si assegnano all'ultima partita per non perdere il totale.
update public.partita pa
   set mostri = ps.monsters_encountered
  from public.player_stats ps
 where ps.user_id = pa.utente_id
   and ps.monsters_encountered > 0
   and pa.id = (select p2.id from public.partita p2 where p2.utente_id = pa.utente_id order by p2.inizio desc limit 1);

insert into public.attraversa (partita_id, checkpoint_id, tempo_trascorso)
select sc.session_id, sc.checkpoint_id, sc.elapsed_seconds from public.session_checkpoints sc;

insert into public.classifica (utente_id, data, difficolta, tempo)
select l.user_id, l.completed_at, l.difficulty, l.completion_seconds from public.leaderboard l order by l.id;

insert into public.collezionabile (id, nome, descrizione, capitolo, tipo)
select c.id, c.name, c.description, c.chapter, c.collectible_type from public.collectibles c;

insert into public.raccoglie (utente_id, collezionabile_id, data)
select pc.user_id, pc.collectible_id, pc.collected_at from public.player_collectibles pc;

insert into public.salvataggio (utente_id, slot, versione, capitolo_id, checkpoint_id, tempo_di_gioco, salvato_il_ms, dati, creato_il, aggiornato_il)
select cs.user_id, cs.slot, cs.save_version, cs.chapter_id, cs.checkpoint_id, cs.play_time_seconds,
       cs.saved_at_ms, cs.data, cs.created_at, cs.updated_at
  from public.cloud_saves cs;

-- Catalogo delle impostazioni sincronizzabili (chiavi di SettingsData; dispositivi e consensi restano locali).
insert into public.impostazione (id, categoria) values
  ('master_volume',        'audio'),
  ('music_volume',         'audio'),
  ('sfx_volume',           'audio'),
  ('voice_volume',         'audio'),
  ('mouse_sensitivity',    'controlli'),
  ('invert_y',             'controlli'),
  ('field_of_view',        'controlli'),
  ('head_bob',             'controlli'),
  ('subtitles',            'accessibilita'),
  ('language',             'accessibilita'),
  ('reduce_jumpscares',    'accessibilita'),
  ('reduce_flashing_lights', 'accessibilita'),
  ('realistic_eyelids',    'gioco'),
  ('hallucinations',       'gioco')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 5. Trigger di registrazione (stesso trigger, nuova tabella)
-- ---------------------------------------------------------------------
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nickname text := nullif(btrim(new.raw_user_meta_data ->> 'username'), '');
begin
  -- Utenti creati dalla dashboard senza metadati: nome provvisorio valido (19 caratteri).
  if v_nickname is null then
    v_nickname := 'player_' || substr(replace(new.id::text, '-', ''), 1, 12);
  end if;

  -- Formato non valido o nome gia' usato => il vincolo fallisce e la registrazione viene annullata.
  insert into public.utente (id, nickname) values (new.id, v_nickname);
  return new;
end;
$$;
comment on function private.handle_new_user() is 'Trigger su auth.users: crea la riga di utente alla registrazione.';

-- ---------------------------------------------------------------------
-- 6. Eliminazione delle vecchie tabelle
-- ---------------------------------------------------------------------
drop table public.player_collectibles, public.collectibles,
           public.session_checkpoints, public.checkpoints,
           public.leaderboard, public.player_achievements, public.achievements,
           public.cloud_saves, public.game_sessions, public.game_rules,
           public.player_stats, public.server_settings, public.profiles cascade;

-- ---------------------------------------------------------------------
-- 7. Vista delle statistiche (calcolate, non memorizzate)
-- ---------------------------------------------------------------------
create view public.statistiche
  with (security_invoker = true)
as
select u.id as utente_id,
       (select count(*) from public.gioca g join public.partita p on p.id = g.partita_id
         where g.utente_id = u.id)::int                                                              as partite_giocate,
       (select count(*) from public.gioca g join public.partita p on p.id = g.partita_id
         where g.utente_id = u.id and p.stato = 'completed')::int                                    as partite_completate,
       (select coalesce(sum(p.morti), 0) from public.gioca g join public.partita p on p.id = g.partita_id
         where g.utente_id = u.id)::int                                                              as morti_totali,
       (select coalesce(sum(p.mostri), 0) from public.gioca g join public.partita p on p.id = g.partita_id
         where g.utente_id = u.id)::int                                                              as mostri_incontrati,
       (select count(*) from public.raccoglie r join public.collezionabile c on c.id = r.collezionabile_id
         where r.utente_id = u.id and c.tipo in ('document', 'recording', 'photo'))::int              as documenti_trovati,
       (select count(*) from public.raccoglie r join public.collezionabile c on c.id = r.collezionabile_id
         where r.utente_id = u.id and c.tipo = 'secret')::int                                         as segreti_trovati,
       u.tempo_di_gioco,
       (select min(p.durata) from public.gioca g join public.partita p on p.id = g.partita_id
         where g.utente_id = u.id and p.stato = 'completed')                                         as miglior_tempo
  from public.utente u;
comment on view public.statistiche is 'Statistiche del giocatore calcolate da gioca/partita, raccoglie e utente (security_invoker: ognuno vede solo le proprie).';

-- ---------------------------------------------------------------------
-- 8. RLS e GRANT
-- ---------------------------------------------------------------------
alter table public.checkpoint     enable row level security;
alter table public.utente         enable row level security;
alter table public.trofeo         enable row level security;
alter table public.ottiene        enable row level security;
alter table public.partita        enable row level security;
alter table public.attraversa     enable row level security;
alter table public.classifica     enable row level security;
alter table public.impostazione   enable row level security;
alter table public.modifica       enable row level security;
alter table public.collezionabile enable row level security;
alter table public.raccoglie      enable row level security;
alter table public.salvataggio    enable row level security;

-- (select auth.uid()): valutato una volta per query.
create policy utente_select_own on public.utente
  for select to authenticated using ((select auth.uid()) = id);
create policy utente_update_own on public.utente
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy ottiene_select_own   on public.ottiene   for select to authenticated using ((select auth.uid()) = utente_id);
create policy gioca_select_own on public.gioca
  for select to authenticated using ((select auth.uid()) = utente_id);
create policy partita_select_own on public.partita
  for select to authenticated
  using (exists (select 1 from public.gioca g
                  where g.partita_id = partita.id and g.utente_id = (select auth.uid())));

create policy classifica_select_own on public.classifica for select to authenticated using ((select auth.uid()) = utente_id);
create policy modifica_select_own  on public.modifica  for select to authenticated using ((select auth.uid()) = utente_id);
create policy raccoglie_select_own on public.raccoglie for select to authenticated using ((select auth.uid()) = utente_id);
create policy attraversa_select_own on public.attraversa
  for select to authenticated
  using (exists (select 1 from public.gioca g
                  where g.partita_id = attraversa.partita_id and g.utente_id = (select auth.uid())));

create policy salvataggio_select_own on public.salvataggio for select to authenticated using ((select auth.uid()) = utente_id);
create policy salvataggio_delete_own on public.salvataggio for delete to authenticated using ((select auth.uid()) = utente_id);

-- Cataloghi pubblici in sola lettura.
create policy trofeo_read_all         on public.trofeo         for select to anon, authenticated using (true);
create policy checkpoint_read_all     on public.checkpoint     for select to anon, authenticated using (true);
create policy collezionabile_read_all on public.collezionabile for select to anon, authenticated using (true);
create policy impostazione_read_all   on public.impostazione   for select to anon, authenticated using (true);

revoke all on public.checkpoint, public.utente, public.trofeo, public.ottiene, public.partita, public.attraversa,
              public.classifica, public.impostazione, public.modifica, public.collezionabile, public.raccoglie,
              public.salvataggio, public.statistiche
  from public, anon, authenticated;

grant select on public.trofeo, public.checkpoint, public.collezionabile, public.impostazione to anon, authenticated;
grant select on public.utente, public.ottiene, public.partita, public.attraversa, public.classifica,
                public.modifica, public.raccoglie, public.salvataggio, public.statistiche
  to authenticated;
grant delete on public.salvataggio to authenticated;
-- Dell'utente si aggiorna SOLO l'avatar (il nickname passa da change_username).
grant update (avatar_id) on public.utente to authenticated;

revoke all on public.gioca from public, anon, authenticated;
grant select on public.gioca to authenticated;

-- Una partita senza piu' giocatori non ha senso (e conserverebbe dati di un utente cancellato): prima la
-- cancellazione dell'utente eliminava le sue partite a cascata, ora lo fa questo trigger quando sparisce
-- l'ultima riga di gioca di quella partita (la cancellazione di una partita elimina gioca a cascata: qui trova 0 righe).
create function private.elimina_partita_orfana()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.partita p
   where p.id = old.partita_id
     and not exists (select 1 from public.gioca g where g.partita_id = p.id);
  return null;
end;
$$;
revoke all on function private.elimina_partita_orfana() from public, anon, authenticated;
create trigger gioca_elimina_partita_orfana
  after delete on public.gioca
  for each row execute function private.elimina_partita_orfana();

-- ---------------------------------------------------------------------
-- 9. Funzioni RPC (firme e chiavi di risposta invariate; save_settings e' nuova)
-- ---------------------------------------------------------------------
create function private.assert_leaderboard_args(p_period text, p_difficulty text, p_order text)
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if p_period is null or p_period not in ('all', 'week', 'month') then
    raise exception 'invalid period' using errcode = '22023';
  end if;
  if p_order is null or p_order not in ('time', 'score') then
    raise exception 'invalid order' using errcode = '22023';
  end if;
  if p_difficulty is not null
     and not exists (select 1 from private.regole_difficolta(p_difficulty)) then
    raise exception 'invalid difficulty' using errcode = '22023';
  end if;
end;
$$;

-- Miglior risultato per utente nel periodo. Qui si calcolano gli attributi derivati:
--   posizione           = rank() secondo l'ordine scelto (tempo, oppure punteggio);
--   ordine_tempo        = rank() per tempo crescente;
--   ordine_difficolta   = rank() per punteggio decrescente (il punteggio pesa la difficolta').
-- Settimana e mese: date_trunc sul fuso del database (UTC su Supabase); la settimana inizia il lunedi'.
create function private.leaderboard_ranked(p_period text, p_difficulty text, p_order text)
returns table (
  utente_id          uuid,
  entry_id           bigint,
  posizione          bigint,
  difficolta         text,
  tempo              int,
  punteggio          int,
  data               timestamptz,
  ordine_tempo       bigint,
  ordine_difficolta  bigint
)
language sql
stable
set search_path = ''
as $$
  with filtered as (
    select c.id, c.utente_id, c.difficolta, c.tempo, c.data,
           private.punteggio(c.difficolta, c.tempo) as punteggio
      from public.classifica c
     where (p_difficulty is null or c.difficolta = p_difficulty)
       and c.data >= case p_period
                       when 'week'  then date_trunc('week',  now())
                       when 'month' then date_trunc('month', now())
                       else '-infinity'::timestamptz
                     end
  ), best as (
    select distinct on (f.utente_id) f.*
      from filtered f
     order by f.utente_id,
              case when p_order = 'score' then -f.punteggio else f.tempo end,
              f.data
  )
  select b.utente_id,
         b.id,
         rank() over (order by case when p_order = 'score' then -b.punteggio else b.tempo end),
         b.difficolta,
         b.tempo,
         b.punteggio,
         b.data,
         rank() over (order by b.tempo),
         rank() over (order by b.punteggio desc)
    from best b;
$$;

create function public.is_username_available(p_username text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_username is not null
     and p_username ~ '^[A-Za-z0-9_]{3,20}$'
     and not exists (select 1 from public.utente u where lower(u.nickname) = lower(p_username));
$$;

create function public.start_game_session(p_difficulty text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_id  uuid;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_difficulty is null or not exists (select 1 from private.regole_difficolta(p_difficulty)) then
    raise exception 'invalid difficulty' using errcode = '22023';
  end if;
  -- Serializza le aperture di partita dello stesso utente: con la ponte GIOCA l'indice unico parziale
  -- "una sola partita aperta" non e' piu' esprimibile, quindi la regola e' garantita da questo lock.
  -- Lock advisory di transazione (non sulla riga di utente): end_game_session e record_checkpoint bloccano
  -- prima la partita e poi aggiornano utente, un lock sulla riga di utente qui creerebbe un deadlock.
  perform pg_advisory_xact_lock(hashtextextended('lucid.start_game_session:' || v_uid::text, 0));

  if (select count(*) from public.partita pa
       where exists (select 1 from public.gioca g where g.partita_id = pa.id and g.utente_id = v_uid) and pa.inizio > now() - interval '1 hour') >= 20 then
    raise exception 'too many sessions' using errcode = 'LU006';
  end if;

  -- Una sola partita aperta: l'eventuale precedente viene chiusa come abbandonata.
  update public.partita pa
     set stato = 'abandoned',
         fine = now(),
         durata = floor(extract(epoch from now() - pa.inizio))::int
   where exists (select 1 from public.gioca g where g.partita_id = pa.id and g.utente_id = v_uid) and pa.stato = 'open';

  insert into public.partita (difficolta)
  values (p_difficulty)
  returning id into v_id;

  -- Relazione GIOCA: il gioco e' single player, quindi una sola riga (la partita e il suo giocatore).
  insert into public.gioca (utente_id, partita_id)
  values (v_uid, v_id);

  return v_id;
end;
$$;

create function public.record_checkpoint(p_session_id uuid, p_checkpoint_id text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid      uuid := auth.uid();
  v_partita  public.partita%rowtype;
  v_rules    record;
  v_capitolo smallint;
  v_elapsed  int;
  v_last     int;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  select c.capitolo into v_capitolo from public.checkpoint c where c.id = p_checkpoint_id;
  if not found then
    raise exception 'unknown checkpoint' using errcode = '22023';
  end if;

  -- Proprieta'' (riga in gioca) + partita aperta, con lock: le chiamate concorrenti si serializzano.
  select * into v_partita
    from public.partita pa
   where pa.id = p_session_id and exists (select 1 from public.gioca g where g.partita_id = pa.id and g.utente_id = v_uid) and pa.stato = 'open'
   for update;
  if not found then
    raise exception 'session not open' using errcode = 'LU001';
  end if;

  select * into v_rules from private.regole_difficolta(v_partita.difficolta);
  if v_capitolo > v_rules.max_capitolo then
    raise exception 'checkpoint outside the playable chapters' using errcode = '22023';
  end if;

  -- Idempotente: lo stesso checkpoint nella stessa partita non e' un errore e non cambia i dati.
  if exists (select 1 from public.attraversa a
              where a.partita_id = v_partita.id and a.checkpoint_id = p_checkpoint_id) then
    return false;
  end if;

  v_elapsed := floor(extract(epoch from now() - v_partita.inizio))::int;

  select max(a.tempo_trascorso) into v_last
    from public.attraversa a
   where a.partita_id = v_partita.id;
  if v_last is not null and v_elapsed - v_last < v_rules.intervallo_checkpoint then
    raise exception 'checkpoint too soon' using errcode = 'LU007';
  end if;

  insert into public.attraversa (partita_id, checkpoint_id, tempo_trascorso)
  values (v_partita.id, p_checkpoint_id, v_elapsed);

  -- Ultimo checkpoint raggiunto dal giocatore (attributo checkpoint_id di USER).
  update public.utente u set checkpoint_id = p_checkpoint_id where u.id = v_uid;
  return true;
end;
$$;

create function public.end_game_session(
  p_session_id      uuid,
  p_outcome         text,
  p_chapter         int,
  p_deaths          int,
  p_monsters        int,
  p_client_seconds  int,
  p_ending          text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid       uuid := auth.uid();
  v_partita   public.partita%rowtype;
  v_rules     record;
  v_dur       int;
  v_score     int;
  v_deaths    int;
  v_monsters  int;
  v_tolerance int;
  v_route_ok  boolean := false;
  v_new       jsonb := '[]'::jsonb;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  select * into v_partita
    from public.partita pa
   where pa.id = p_session_id and exists (select 1 from public.gioca g where g.partita_id = pa.id and g.utente_id = v_uid) and pa.stato = 'open'
   for update;
  if not found then
    raise exception 'session not open' using errcode = 'LU001';
  end if;

  if p_outcome is null or p_outcome not in ('completed', 'died', 'abandoned') then
    raise exception 'invalid outcome' using errcode = '22023';
  end if;

  select * into v_rules from private.regole_difficolta(v_partita.difficolta);

  if p_chapter is null or p_chapter < 1 or p_chapter > v_rules.max_capitolo then
    raise exception 'invalid chapter' using errcode = '22023';
  end if;
  if p_ending is not null and p_ending not in ('escape', 'containment', 'lucid', 'secret') then
    raise exception 'invalid ending' using errcode = '22023';
  end if;
  if p_client_seconds is null or p_client_seconds < 0 then
    raise exception 'invalid client duration' using errcode = '22023';
  end if;

  -- Durata ufficiale decisa dal SERVER.
  v_dur := floor(extract(epoch from now() - v_partita.inizio))::int;

  v_tolerance := greatest(120, v_dur / 10);
  if p_client_seconds > v_dur + 30 or p_client_seconds < v_dur - v_tolerance then
    raise exception 'duration mismatch' using errcode = 'LU003';
  end if;

  v_deaths   := least(greatest(coalesce(p_deaths, 0), 0), 999);
  v_monsters := least(greatest(coalesce(p_monsters, 0), 0), 50);

  if p_outcome = 'completed' then
    if p_ending is null then
      raise exception 'ending required' using errcode = '22023';
    end if;
    if p_chapter <> v_rules.max_capitolo then
      raise exception 'chapter mismatch' using errcode = '22023';
    end if;
    if v_dur < v_rules.min_secondi then
      raise exception 'implausible time' using errcode = 'LU002';
    end if;

    -- Percorso: TUTTI i checkpoint obbligatori dei capitoli giocabili, registrati dal server in questa partita...
    if exists (select 1 from public.checkpoint c
                where c.obbligatorio and c.capitolo <= v_rules.max_capitolo
                  and not exists (select 1 from public.attraversa a
                                   where a.partita_id = v_partita.id and a.checkpoint_id = c.id)) then
      raise exception 'checkpoint route incomplete' using errcode = 'LU008';
    end if;
    -- ...e in ordine: tempi del server strettamente crescenti secondo (capitolo, sequenza).
    if exists (select 1
                 from (select a.tempo_trascorso,
                              lag(a.tempo_trascorso) over (order by c.capitolo, c.sequenza) as prev_elapsed
                         from public.attraversa a
                         join public.checkpoint c on c.id = a.checkpoint_id
                        where a.partita_id = v_partita.id
                          and c.obbligatorio and c.capitolo <= v_rules.max_capitolo) o
                where o.prev_elapsed is not null and o.tempo_trascorso <= o.prev_elapsed) then
      raise exception 'checkpoint route out of order' using errcode = 'LU008';
    end if;
    v_route_ok := true;

    v_score := private.punteggio(v_partita.difficolta, v_dur);

    insert into public.classifica (utente_id, difficolta, tempo)
    values (v_uid, v_partita.difficolta, v_dur);
  end if;

  update public.partita pa
     set stato         = p_outcome,
         fine          = now(),
         durata        = v_dur,
         durata_client = p_client_seconds,
         capitolo      = p_chapter,
         finale        = case when p_outcome = 'completed' then p_ending end,
         morti         = v_deaths,
         mostri        = v_monsters
   where pa.id = v_partita.id;

  update public.utente u
     set tempo_di_gioco = u.tempo_di_gioco + least(v_dur, 6 * 3600)
   where u.id = v_uid;

  -- Trofei server (sbloccabile_dal_client = false): SOLO con percorso validato. Idempotenti.
  if v_route_ok then
    with inserted as (
      insert into public.ottiene (utente_id, trofeo_task)
      select v_uid, t.task
        from public.trofeo t
       where t.sbloccabile_dal_client = false
         and (    t.task = 'FIRST_NIGHT'
              or (t.task = 'NO_FEAR'        and v_deaths = 0)
              or (t.task = 'LUCID'          and p_ending = 'lucid')
              or (t.task = 'NO_ESCAPE'      and p_ending = 'containment')
              or (t.task = 'MASTER_OF_FEAR' and v_partita.difficolta = 'hard' and v_deaths = 0))
      on conflict (utente_id, trofeo_task) do nothing
      returning trofeo_task
    )
    select coalesce(jsonb_agg(i.trofeo_task order by i.trofeo_task), '[]'::jsonb)
      into v_new
      from inserted i;
  end if;

  return jsonb_build_object(
    'duration_seconds', v_dur,
    'score',            coalesce(v_score, 0),
    'on_leaderboard',   v_score is not null,
    'new_achievements', v_new
  );
end;
$$;

create function public.unlock_achievement(p_achievement_id text, p_session_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := auth.uid();
  v_rows int;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not exists (select 1 from public.trofeo t where t.task = p_achievement_id) then
    raise exception 'unknown achievement' using errcode = '22023';
  end if;
  if not exists (select 1 from public.trofeo t where t.task = p_achievement_id and t.sbloccabile_dal_client) then
    raise exception 'achievement not client-unlockable' using errcode = 'LU004';
  end if;
  -- Legato a una partita del giocatore aperta, o chiusa da meno di 10 minuti (invii in coda).
  if not exists (select 1 from public.partita pa
                  where pa.id = p_session_id and exists (select 1 from public.gioca g where g.partita_id = pa.id and g.utente_id = v_uid)
                    and (pa.stato = 'open' or pa.fine > now() - interval '10 minutes')) then
    raise exception 'no valid session' using errcode = 'LU005';
  end if;

  insert into public.ottiene (utente_id, trofeo_task)
  values (v_uid, p_achievement_id)
  on conflict (utente_id, trofeo_task) do nothing;

  get diagnostics v_rows = row_count;
  return v_rows = 1;
end;
$$;

create function public.record_collectible(p_collectible_id text, p_session_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := auth.uid();
  v_rows int;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not exists (select 1 from public.collezionabile c where c.id = p_collectible_id) then
    raise exception 'unknown collectible' using errcode = '22023';
  end if;
  if not exists (select 1 from public.partita pa
                  where pa.id = p_session_id and exists (select 1 from public.gioca g where g.partita_id = pa.id and g.utente_id = v_uid) and pa.stato = 'open') then
    raise exception 'session not open' using errcode = 'LU001';
  end if;

  insert into public.raccoglie (utente_id, collezionabile_id)
  values (v_uid, p_collectible_id)
  on conflict (utente_id, collezionabile_id) do nothing;

  get diagnostics v_rows = row_count;
  return v_rows = 1;
end;
$$;

create function public.get_leaderboard(
  p_period     text default 'all',
  p_difficulty text default null,
  p_order      text default 'time',
  p_limit      int  default 50
)
returns table (
  rank               bigint,
  username           text,
  difficulty         text,
  completion_seconds int,
  score              int,
  completed_at       timestamptz,
  ordine_tempo       bigint,
  ordine_difficolta  bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  perform private.assert_leaderboard_args(p_period, p_difficulty, p_order);

  return query
    select r.posizione, u.nickname, r.difficolta, r.tempo, r.punteggio, r.data, r.ordine_tempo, r.ordine_difficolta
      from private.leaderboard_ranked(p_period, p_difficulty, p_order) r
      join public.utente u on u.id = r.utente_id
     order by r.posizione, r.data, r.entry_id
     limit least(greatest(coalesce(p_limit, 50), 1), 100);
end;
$$;

create function public.get_my_rank(
  p_period     text default 'all',
  p_difficulty text default null,
  p_order      text default 'time'
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_rank  bigint;
  v_secs  int;
  v_score int;
  v_total bigint;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  perform private.assert_leaderboard_args(p_period, p_difficulty, p_order);

  select count(*) into v_total
    from private.leaderboard_ranked(p_period, p_difficulty, p_order);

  select r.posizione, r.tempo, r.punteggio
    into v_rank, v_secs, v_score
    from private.leaderboard_ranked(p_period, p_difficulty, p_order) r
   where r.utente_id = v_uid;

  return jsonb_build_object(
    'ranked',             v_rank is not null,
    'rank',               coalesce(v_rank, 0),
    'total_players',      v_total,
    'completion_seconds', coalesce(v_secs, 0),
    'score',              coalesce(v_score, 0)
  );
end;
$$;

create function public.change_username(p_username text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_utente    public.utente%rowtype;
  v_uid       uuid := auth.uid();
  v_cooldown  int := private.cooldown_nickname();
  v_next      timestamptz;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_username is null or p_username !~ '^[A-Za-z0-9_]{3,20}$' then
    raise exception 'invalid username' using errcode = '22023';
  end if;

  select * into v_utente from public.utente u where u.id = v_uid for update;
  if not found then
    raise exception 'profile not found' using errcode = '22023';
  end if;
  if v_utente.nickname = p_username then
    raise exception 'username unchanged' using errcode = '22023';
  end if;

  if v_utente.ultimo_cambio_nickname is not null
     and v_utente.ultimo_cambio_nickname + make_interval(secs => v_cooldown) > now() then
    raise exception 'username changed too recently' using errcode = 'LU009',
          hint = 'next change after ' || to_char((v_utente.ultimo_cambio_nickname + make_interval(secs => v_cooldown)) at time zone 'UTC',
                                                 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
  end if;

  -- Il cambio di sole maiuscole/minuscole del proprio nome e' ammesso.
  if exists (select 1 from public.utente u
              where lower(u.nickname) = lower(p_username) and u.id <> v_uid) then
    raise exception 'username taken' using errcode = '23505';
  end if;

  update public.utente u
     set nickname = p_username,
         ultimo_cambio_nickname = now()
   where u.id = v_uid;

  v_next := now() + make_interval(secs => v_cooldown);
  return jsonb_build_object('username', p_username, 'next_change_at', v_next);
end;
$$;

-- Salvataggi nel cloud
create function public.upsert_cloud_save(
  p_slot               text,
  p_save_version       int,
  p_chapter_id         text,
  p_checkpoint_id      text,
  p_play_time_seconds  double precision,
  p_saved_at_ms        bigint,
  p_data               jsonb
)
returns public.salvataggio
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid     uuid := auth.uid();
  v_row     public.salvataggio%rowtype;
  v_now_ms  bigint := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  if p_slot is null or p_slot not in ('auto', 'manual') then
    raise exception 'invalid slot' using errcode = '22023';
  end if;
  if p_save_version is null or p_save_version <= 0 then
    raise exception 'invalid save version' using errcode = '22023';
  end if;
  if p_chapter_id is not null and char_length(p_chapter_id) > 64 then
    raise exception 'chapter id too long' using errcode = '22023';
  end if;
  if p_checkpoint_id is not null and char_length(p_checkpoint_id) > 64 then
    raise exception 'checkpoint id too long' using errcode = '22023';
  end if;
  -- NaN e' maggiore di ogni numero in Postgres: il confronto con il massimo lo esclude.
  if p_play_time_seconds is not null
     and not (p_play_time_seconds >= 0 and p_play_time_seconds <= 3153600000) then
    raise exception 'invalid play time' using errcode = '22023';
  end if;
  -- Al massimo 5 minuti nel futuro (orologi sballati, ritardi di rete).
  if p_saved_at_ms is null or p_saved_at_ms < 0 or p_saved_at_ms > v_now_ms + 300000 then
    raise exception 'invalid save timestamp' using errcode = '22023';
  end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then
    raise exception 'data must be a json object' using errcode = '22023';
  end if;
  if pg_column_size(p_data) > 262144 then
    raise exception 'data too large' using errcode = '22023';
  end if;

  select * into v_row
    from public.salvataggio s
   where s.utente_id = v_uid and s.slot = p_slot
   for update;

  if found then
    -- Piu' vecchio di quanto salvato: nessuna modifica, si restituisce la riga esistente.
    if p_saved_at_ms < v_row.salvato_il_ms then
      return v_row;
    end if;
    -- Anti-spam: una scrittura accettata ogni 2 s per slot.
    if v_row.aggiornato_il > now() - interval '2 seconds' then
      raise exception 'cloud save too frequent' using errcode = 'LU010';
    end if;

    update public.salvataggio s
       set versione       = p_save_version,
           capitolo_id    = p_chapter_id,
           checkpoint_id  = p_checkpoint_id,
           tempo_di_gioco = p_play_time_seconds,
           salvato_il_ms  = p_saved_at_ms,
           dati           = p_data,
           aggiornato_il  = now()
     where s.utente_id = v_uid and s.slot = p_slot
    returning s.* into v_row;
    return v_row;
  end if;

  insert into public.salvataggio as s
         (utente_id, slot, versione, capitolo_id, checkpoint_id, tempo_di_gioco, salvato_il_ms, dati)
  values (v_uid, p_slot, p_save_version, p_chapter_id, p_checkpoint_id, p_play_time_seconds, p_saved_at_ms, p_data)
  on conflict (utente_id, slot) do update
     set versione       = excluded.versione,
         capitolo_id    = excluded.capitolo_id,
         checkpoint_id  = excluded.checkpoint_id,
         tempo_di_gioco = excluded.tempo_di_gioco,
         salvato_il_ms  = excluded.salvato_il_ms,
         dati           = excluded.dati,
         aggiornato_il  = now()
   where excluded.salvato_il_ms >= s.salvato_il_ms
  returning s.* into v_row;

  if not found then
    select * into v_row from public.salvataggio s where s.utente_id = v_uid and s.slot = p_slot;
  end if;
  return v_row;
end;
$$;

create function public.get_cloud_saves()
returns setof public.salvataggio
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  return query
    select s.*
      from public.salvataggio s
     where s.utente_id = v_uid
     order by s.slot;
end;
$$;

create function public.delete_cloud_save(p_slot text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := auth.uid();
  v_rows int;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_slot is null or p_slot not in ('auto', 'manual') then
    raise exception 'invalid slot' using errcode = '22023';
  end if;

  delete from public.salvataggio s where s.utente_id = v_uid and s.slot = p_slot;
  get diagnostics v_rows = row_count;
  return v_rows > 0;
end;
$$;

-- Impostazioni (MODIFICA): p_values = {"master_volume": 0.8, "invert_y": true, "language": "it", ...}
create function public.save_settings(p_values jsonb)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_rows  int;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_values is null or jsonb_typeof(p_values) <> 'object' then
    raise exception 'values must be a json object' using errcode = '22023';
  end if;
  if (select count(*) from jsonb_object_keys(p_values)) > 64 then
    raise exception 'too many settings' using errcode = '22023';
  end if;
  -- Chiavi sconosciute, valori non scalari o troppo lunghi: tutto rifiutato.
  if exists (select 1 from jsonb_each(p_values) e
              where not exists (select 1 from public.impostazione i where i.id = e.key)
                 or jsonb_typeof(e.value) not in ('string', 'number', 'boolean')
                 or char_length(e.value #>> '{}') > 64) then
    raise exception 'invalid setting' using errcode = '22023';
  end if;

  insert into public.modifica as m (utente_id, impostazione_id, valore)
  select v_uid, e.key, e.value #>> '{}'
    from jsonb_each(p_values) e
  on conflict (utente_id, impostazione_id) do update set valore = excluded.valore;

  get diagnostics v_rows = row_count;
  return v_rows;
end;
$$;

-- ---------------------------------------------------------------------
-- 10. Permessi sulle funzioni
-- ---------------------------------------------------------------------
revoke execute on all functions in schema public  from public, anon, authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;

grant execute on function public.start_game_session(text)                                   to authenticated;
grant execute on function public.end_game_session(uuid, text, int, int, int, int, text)     to authenticated;
grant execute on function public.record_checkpoint(uuid, text)                              to authenticated;
grant execute on function public.unlock_achievement(text, uuid)                             to authenticated;
grant execute on function public.record_collectible(text, uuid)                             to authenticated;
grant execute on function public.get_my_rank(text, text, text)                              to authenticated;
grant execute on function public.get_leaderboard(text, text, text, int)                     to anon, authenticated;
grant execute on function public.is_username_available(text)                                to anon, authenticated;
grant execute on function public.change_username(text)                                      to authenticated;
grant execute on function public.upsert_cloud_save(text, int, text, text, double precision, bigint, jsonb) to authenticated;
grant execute on function public.get_cloud_saves()                                          to authenticated;
grant execute on function public.delete_cloud_save(text)                                    to authenticated;
grant execute on function public.save_settings(jsonb)                                       to authenticated;

comment on function public.start_game_session(text) is 'Apre una partita (inizio = now() del server). Chiude come abandoned la partita aperta precedente.';
comment on function public.record_checkpoint(uuid, text) is 'Registra un checkpoint (relazione ATTRAVERSA) nella partita aperta: idempotente, tempo misurato dal server, intervallo minimo da regole_difficolta. Aggiorna utente.checkpoint_id.';
comment on function public.end_game_session(uuid, text, int, int, int, int, text) is 'Chiude la partita una sola volta: durata del server, plausibilita'', percorso di checkpoint (completed), classifica, tempo_di_gioco e trofei server nella stessa transazione.';
comment on function public.unlock_achievement(text, uuid) is 'Sblocco idempotente di un trofeo sbloccabile_dal_client (relazione OTTIENE), legato a una partita valida.';
comment on function public.record_collectible(text, uuid) is 'Registra un collezionabile (relazione RACCOGLIE), idempotente.';
comment on function public.get_leaderboard(text, text, text, int) is 'Classifica (all/week/month, per difficolta'', per tempo o punteggio) con gli attributi derivati posizione (rank), ordine_tempo e ordine_difficolta. Pubblica, max 100 righe.';
comment on function public.get_my_rank(text, text, text) is 'Posizione personale nella classifica scelta, calcolata su tutti i giocatori.';
comment on function public.is_username_available(text) is 'true se il nickname ha un formato valido e non e'' usato.';
comment on function public.change_username(text) is 'Cambia il nickname (formato, unicita'', intervallo minimo da cooldown_nickname).';
comment on function public.upsert_cloud_save(text, int, text, text, double precision, bigint, jsonb) is 'Scrive lo slot di salvataggio dell''utente corrente: vince salvato_il_ms piu'' recente, max una scrittura ogni 2 s per slot (LU010), dati <= 256 KiB.';
comment on function public.get_cloud_saves() is 'Salvataggi dell''utente corrente (al massimo uno per slot).';
comment on function public.delete_cloud_save(text) is 'Elimina lo slot dell''utente corrente: true se esisteva.';
comment on function public.save_settings(jsonb) is 'Salva in blocco le impostazioni dell''utente (relazione MODIFICA): chiavi del catalogo impostazione, valori scalari max 64 caratteri. Restituisce quante righe ha scritto.';
