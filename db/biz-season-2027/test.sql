begin;
set local search_path=pg_temp,pg_catalog;
create temp table sim(d date);
insert into sim values ('2026-12-31');
create temp table biz_wallets(user_id int primary key,cash bigint);
create temp table biz_bank(user_id int primary key,bal bigint,updated_at timestamptz);
create temp table profiles(id int,name text);
create temp table biz_seasons(id text primary key, top jsonb);
create temp table am_titles(user_id int,tid text);
create temp table ac_wallet(user_id int primary key, coins int default 0);
create temp table notifications(user_id int,kind text, actor int,payload jsonb);
create temp table biz_auctions(id int,settled boolean,top_user int,top_bid bigint,bids int);
create temp table biz_holdings(user_id int,qty bigint,sym int);
create temp table biz_fx(user_id int,margin bigint,pnl bigint);
create temp table biz_companies(treasury bigint,capital bigint,revenue_total bigint,acq_price bigint,proj_cost bigint,support_amt bigint,withdraw_amt bigint);
create temp table biz_co_members(salary bigint);
create temp table biz_co_shares(cost bigint);
create temp table biz_co_px(price bigint);
create temp table biz_co_deals(price bigint,status text);
create temp table biz_co_wars(stake bigint,a_rev0 bigint,b_rev0 bigint,status text);
create temp table biz_loans(principal bigint,repaid bigint,status text);
create temp table biz_loan_offers(amount bigint,status text);
create temp table biz_bets(amount bigint,payout bigint);
create temp table biz_hl(bet bigint,pot bigint);
create temp table biz_vs(stake bigint,status text);
create temp table biz_pool(amount bigint);
create function pg_temp.today_jst() returns date language sql as 'select d from sim';
create function pg_temp.biz_yen(int) returns numeric language sql as 'select $1::numeric';
create function pg_temp.biz_fx_pnl(biz_fx) returns bigint language sql as 'select ($1).pnl';
create function pg_temp.biz_networth(int) returns bigint language sql as 'select cash+coalesce(bal,0) from biz_wallets left join biz_bank using(user_id) where user_id=$1';
CREATE OR REPLACE FUNCTION pg_temp.biz_season_end(p_id text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY INVOKER
 SET search_path TO pg_temp, pg_catalog
AS $function$
declare r record; k int := 0; top jsonb := '[]'::jsonb; gs int[] := array[100,60,40,20,20,20,20,20,20,20]; mon text := ltrim(substr(p_id, 5, 2), '0'); tname text;
begin
  perform pg_advisory_xact_lock(hashtext('test_atsumaru_tick_20261228'));
  if exists(select 1 from biz_seasons where id = p_id) then return json_build_object('ok', false, 'msg', 'done'); end if;
  -- Keep ranking, liquidation and savings consistent during a transfer.
  lock table biz_wallets, biz_bank, biz_holdings, biz_fx in share row exclusive mode;
  for r in select w.user_id, p.name, pg_temp.biz_networth(w.user_id) net from biz_wallets w join profiles p on p.id = w.user_id order by 3 desc limit 10 loop
    k := k + 1;
    tname := case when k = 1 then mon || '月の銀河王' when k <= 3 then mon || '月の大富豪 ' || k || '位' else mon || '月のトップ10' end;
    insert into am_titles(user_id, tid) values (r.user_id, 'ss_' || p_id || '_' || k) on conflict do nothing;
    insert into ac_wallet(user_id) values (r.user_id) on conflict do nothing;
    update ac_wallet set coins = coins + gs[k] where user_id = r.user_id;
    insert into notifications(user_id, kind, actor, payload) values (r.user_id, 'am_news', null, jsonb_build_object('title', '🏆 ' || mon || '月シーズン ' || k || '位！', 'body', '限定称号「' || tname || '」と ' || gs[k] || 'G をもらいました'));
    top := top || jsonb_build_array(jsonb_build_object('rank', k, 'id', r.user_id, 'name', r.name, 'net', r.net));
  end loop;
  update biz_wallets w set cash = w.cash + coalesce((select sum(floor(h.qty * pg_temp.biz_yen(h.sym)))::bigint from biz_holdings h where h.user_id = w.user_id), 0)
    + coalesce((select sum(greatest(0, f.margin + pg_temp.biz_fx_pnl(f)))::bigint from biz_fx f where f.user_id = w.user_id), 0);
  delete from biz_holdings; delete from biz_fx;
  if p_id < '202701' then
    -- December 2026 closes on Jan 1 JST. The bank balance stays intact.
    update biz_wallets set cash = cash / 100;
  else
    -- Use the allowance once. Keep the savings portion in the bank.
    -- Combined rounding is applied only once. Unused allowance is not a grant.
    with amounts as materialized (
      select w.user_id, w.cash::numeric + coalesce(b.bal,0) as total,
             coalesce(b.bal,0) as savings
      from biz_wallets w left join biz_bank b using(user_id)
    ), carry as materialized (
      select user_id,
        (least(total,100000) + floor(greatest(total-100000,0)/100)) as next_total,
        least(savings,100000) + greatest(savings-100000,0)/100 as next_bank
      from amounts
    ), saved as (
      update biz_bank b set bal = c.next_bank, updated_at = now()
        from carry c where b.user_id = c.user_id and b.bal <> c.next_bank
      returning b.user_id
    )
    update biz_wallets w set cash = (c.next_total - c.next_bank)::bigint
      from carry c where w.user_id = c.user_id;
  end if;
  update biz_companies set treasury = treasury / 100, capital = capital / 100, revenue_total = revenue_total / 100, acq_price = acq_price / 100, proj_cost = proj_cost / 100,
    support_amt = coalesce(support_amt, 0) / 100, withdraw_amt = coalesce(withdraw_amt, 0) / 100;
  update biz_co_members set salary = salary / 100;
  update biz_co_shares set cost = cost / 100;
  update biz_co_px set price = greatest(1, price / 100);
  update biz_co_deals set price = price / 100 where status = 'open';
  update biz_co_wars set stake = stake / 100, a_rev0 = a_rev0 / 100, b_rev0 = b_rev0 / 100 where status in ('open','live');
  update biz_loans set principal = principal / 100, repaid = coalesce(repaid, 0) / 100 where status in ('requested','active');
  update biz_loan_offers set amount = greatest(100, amount / 100) where status = 'open';
  update biz_bets set amount = amount / 100 where payout is null;
  update biz_hl set bet = bet / 100, pot = pot / 100;
  update biz_vs set stake = stake / 100 where status in ('open','playing');
  update biz_pool set amount = amount / 100;
  insert into biz_seasons(id, top) values (p_id, top);
  insert into notifications(user_id, kind, actor, payload) select id, 'am_news', null, jsonb_build_object('title', '🏁 ' || mon || '月シーズン終了！ 優勝は ' || coalesce(top->0->>'name', '—'),
    'body', case when p_id < '202701' then '株・FXを精算し、現金は100分の1になりました。貯金は全額残ります。称号・会社・馬・不動産も引き継ぎました。' else '株・FXを精算し、現金と貯金の合計10万円までをそのまま、超えた分は100分の1で引き継ぎました。称号・会社・馬・不動産も残ります。' end) from profiles;
  return json_build_object('ok', true, 'top', top);
end $function$
;
CREATE OR REPLACE FUNCTION pg_temp.biz_season_tick()
 RETURNS json
 LANGUAGE plpgsql
 SECURITY INVOKER
 SET search_path TO pg_temp, pg_catalog
AS $function$
declare cur date := date_trunc('month', pg_temp.today_jst())::date; prev text := to_char(cur - 1, 'YYYYMM');
begin
  if prev >= '202611' and not exists(select 1 from biz_seasons where id = prev) then
    perform pg_advisory_xact_lock(hashtext('test_atsumaru_tick_20261228'));
    if exists(select 1 from biz_seasons where id = prev) then return json_build_object('ok', true); end if;
    perform pg_temp.biz_auction_reset();
    return pg_temp.biz_season_end(prev);
  end if;
  return json_build_object('ok', true);
end $function$
;
CREATE OR REPLACE FUNCTION pg_temp.biz_auction_reset()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY INVOKER
 SET search_path TO pg_temp, pg_catalog
AS $function$
declare a biz_auctions;
begin
  for a in select * from biz_auctions where not settled and top_user is not null for update loop
    update biz_wallets set cash = cash + a.top_bid where user_id = a.top_user;
    update biz_auctions set top_bid = 0, top_user = null, bids = 0 where id = a.id;
  end loop;
end $function$
;
insert into biz_seasons values('202611','[]');
insert into biz_wallets values(1,1000000),(2,100000),(3,0);
insert into biz_bank values(1,10080000),(3,100000);
insert into profiles values(1,'A'),(2,'B'),(3,'C');
insert into biz_holdings values(2,2,50000);
insert into biz_fx values(2,100000,-50000);
insert into biz_auctions values(1,false,2,50000,1);
insert into biz_companies(treasury) values(100000000);
insert into biz_loans values(3000000,0,'active');
do $test$ begin
 perform pg_temp.biz_season_tick();
 if (select count(*) from biz_seasons)<>1 then raise exception 'early'; end if;
 update sim set d='2027-01-01';
 perform pg_temp.biz_season_tick();
 perform pg_temp.biz_season_tick();
 if not exists(select from biz_seasons where id='202612' and top->0->>'net'='11080000') or (select count(*) from notifications)<>6 or (select coins from ac_wallet where user_id=1)<>100 or (select cash from biz_wallets where user_id=2)<>3000 or (select cash from biz_wallets where user_id=1)<>10000 or (select bal from biz_bank where user_id=1)<>10080000 or exists(select from biz_holdings) or exists(select from biz_fx) then raise exception 'January'; end if;
end $test$;
create temp table samples as select row_number() over()::int+10 uid,c,b from unnest(array[0,1,99,100,101,50000,99999,100000,100001,100099,100100,1000000,10000000,100000000,1000000000000,99645203188119]::bigint[]) c cross join unnest(array[0,1,99,100,99999,100000,100001,100099,100100,1000000,10000000,10080000]::bigint[]) b;
insert into biz_wallets select uid,c from samples;
insert into biz_bank(user_id,bal) select uid,b from samples where b>0;
update sim set d='2027-02-01';
do $test$ begin
 perform pg_temp.biz_season_tick();
 perform pg_temp.biz_season_tick();
 if (select count(*) from notifications)<>12 or (select count(*) from biz_seasons)<>3 or (select treasury from biz_companies)<>10000 or (select principal from biz_loans)<>300 or not exists(select from biz_seasons where id='202701') then raise exception 'Feb repeated';end if;
 if exists(select from samples s join biz_wallets w on s.uid=w.user_id left join biz_bank k on s.uid=k.user_id where w.cash+coalesce(k.bal,0)<>case when c+b<=100000 then c+b else 99000+(c+b)/100 end or w.cash<0 or coalesce(k.bal,0)<0 or coalesce(k.bal,0)>b or w.cash>c) then raise exception 'carry';end if;
end $test$;
select count(*) as cases, (select count(*) from biz_seasons) as seasons,(select count(*) from notifications) as test_notifications from samples;
rollback;