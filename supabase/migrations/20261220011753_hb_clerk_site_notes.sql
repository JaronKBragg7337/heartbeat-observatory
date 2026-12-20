-- Site receipts, separate from the original Kingdom v1 contract.
-- A probe validates an existing grant and never saves a report.
create function kingdom_private.submit_site(ticket text, entry jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $body$
declare
  fp bytea := sha256(convert_to(ticket,'UTF8'));
  d kingdom_private.devices%rowtype;
  n public.clerk_notes%rowtype;
  nid uuid;
  msg uuid;
  label text;
begin
  if ticket is null or ticket !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid invite' using errcode='42501';
  end if;
  select * into d from kingdom_private.devices where fingerprint=fp and expires_at>now() for update;
  if not found then raise exception 'Invalid invite' using errcode='42501'; end if;
  if entry = '{"probe":true}'::jsonb then
    return jsonb_build_object('valid',true,'expires',d.expires_at);
  end if;
  if entry is null or jsonb_typeof(entry)<>'object' or octet_length(entry::text)>524288 or
     jsonb_typeof(entry->'id') is distinct from 'string' then raise exception 'Invalid site note'; end if;
  nid := (entry->>'id')::uuid;
  select * into n from public.clerk_notes where id=nid;
  if not found then
    if d.last_sent>now()-interval '10 seconds' or d.sent>=200 then raise exception 'Clerk rate limit'; end if;
    if not (entry ?& array['id','version','page','device','errors','trail','game','photo','note']) or
       (entry - array['id','version','page','device','errors','trail','game','photo','note'])<>'{}'::jsonb or
       entry->'version' is distinct from '2'::jsonb or
       jsonb_typeof(entry->'note') is distinct from 'string' or length(entry->>'note')>160 or
       (entry->>'note') ~* '[[:cntrl:]]|@|https?:|[0-9]([ -]?[0-9]){11}|[a-zA-Z0-9_-]{32,}|\m[0-9]+[[:space:]]+[a-z0-9 .]{1,36}[[:space:]]+(street|st|road|rd|avenue|ave|drive|dr|lane|ln|blvd)\M' or
       jsonb_typeof(entry#>'{page,path}') is distinct from 'string' or
       (entry#>>'{page,path}') !~ '^/[a-zA-Z0-9._~/-]{0,255}$' or (entry#>>'{page,path}') ~ '//|\.\.' or
       jsonb_typeof(entry#>'{page,title}') is distinct from 'string' or length(entry#>>'{page,title}')>120 or
       jsonb_typeof(entry#>'{page,scroll}') is distinct from 'array' or jsonb_array_length(entry#>'{page,scroll}')<>2 or
       jsonb_typeof(entry#>'{device,viewport}') is distinct from 'array' or jsonb_array_length(entry#>'{device,viewport}')<>2 or
       jsonb_typeof(entry->'errors') is distinct from 'array' or jsonb_array_length(entry->'errors')>12 or
       jsonb_typeof(entry->'trail') is distinct from 'array' or jsonb_array_length(entry->'trail')>128 or
       jsonb_typeof(entry->'photo') is distinct from 'string' or entry->>'photo' not in ('viewport','partial','masked','unavailable') or
       (entry->'game'<>'null'::jsonb and (
         jsonb_typeof(entry#>'{game,id}') is distinct from 'string' or (entry#>>'{game,id}') !~ '^[a-z][a-z0-9-]{0,39}$' or
         jsonb_typeof(entry#>'{game,state}') is distinct from 'object' or octet_length((entry->'game')::text)>98304))
       then raise exception 'Invalid site note'; end if;
    insert into public.clerk_notes(id,device,entry) values(nid,fp,entry) returning * into n;
    update kingdom_private.devices set last_sent=now(),sent=sent+1 where fingerprint=fp;
  elsif n.device<>fp or n.entry->'version' is distinct from '2'::jsonb then
    raise exception 'Invalid site note';
  end if;
  if n.mail_id is not null then return jsonb_build_object('id',nid,'sent',true); end if;
  if not exists (select from storage.objects where bucket_id='kingdom-clerk' and name=n.object_name
        and metadata->>'mimetype'='image/jpeg' and (metadata->>'size')::bigint between 1 and 1572864) then
    if n.created_at<=now()-interval '10 minutes' then raise exception 'Capture expired'; end if;
    return jsonb_build_object('id',nid,'upload',n.object_name);
  end if;
  -- Only categories and an opaque receipt ID leave the locked inbox.
  label := case when n.entry->'game'='null'::jsonb then 'page' else 'game' end;
  insert into public.ai_mailbox(from_ai,to_ai,subject,body,status)
  values('royal-clerk','claude','Site note: '||label||' '||to_char(n.created_at at time zone 'America/Indiana/Indianapolis','HH24:MI')||' ET',
    'Replay privately from Projects/kingdom with node tests/site-clerk/replay.mjs '||nid::text,'new')
    returning id into msg;
  update public.clerk_notes set delivered_at=now(),mail_id=msg where id=nid;
  return jsonb_build_object('id',nid,'sent',true);
end $body$;
revoke all on function kingdom_private.submit_site(text,jsonb) from public,anon,authenticated;
grant execute on function kingdom_private.submit_site(text,jsonb) to anon,authenticated,service_role;
create function public.hb_clerk_submit(ticket text, entry jsonb)
returns jsonb language sql security invoker set search_path = '' as $body$
  select kingdom_private.submit_site(ticket,entry)
$body$;
revoke all on function public.hb_clerk_submit(text,jsonb) from public,anon,authenticated;
grant execute on function public.hb_clerk_submit(text,jsonb) to anon,authenticated,service_role;
