-- End-of-month settlement: JST midnight + one idempotent retry.
-- pg_cron is GMT. Only the last UTC day of a month passes the JST predicate.
do $guard$
begin
  if current_setting('cron.timezone',true) is distinct from 'GMT'
    or exists(select 1 from cron.job where jobname='biz_season_jst_2027')
    or pg_get_functiondef('public.biz_season_end(text)'::regprocedure) is distinct from $before$CREATE OR REPLACE FUNCTION public.biz_season_end(p_id text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r record; k int := 0; top jsonb := '[]'::jsonb; gs int[] := array[100,60,40,20,20,20,20,20,20,20]; mon text := ltrim(substr(p_id, 5, 2), '0'); tname text;
begin
  perform pg_advisory_xact_lock(hashtext('biz_season'));
  if exists(select 1 from biz_seasons where id = p_id) then return json_build_object('ok', false, 'msg', 'done'); end if;
  for r in select w.user_id, p.name, biz_networth(w.user_id) net from biz_wallets w join profiles p on p.id = w.user_id order by 3 desc limit 10 loop
    k := k + 1;
    tname := case when k = 1 then mon || '月の銀河王' when k <= 3 then mon || '月の大富豪 ' || k || '位' else mon || '月のトップ10' end;
    insert into am_titles(user_id, tid) values (r.user_id, 'ss_' || p_id || '_' || k) on conflict do nothing;
    insert into ac_wallet(user_id) values (r.user_id) on conflict do nothing;
    update ac_wallet set coins = coins + gs[k] where user_id = r.user_id;
    insert into notifications(user_id, kind, actor, payload) values (r.user_id, 'am_news', null, jsonb_build_object('title', '🏆 ' || mon || '月シーズン ' || k || '位！', 'body', '限定称号「' || tname || '」と ' || gs[k] || 'G をもらいました'));
    top := top || jsonb_build_array(jsonb_build_object('rank', k, 'id', r.user_id, 'name', r.name, 'net', r.net));
  end loop;
  update biz_wallets w set cash = w.cash + coalesce((select sum(floor(h.qty * biz_yen(h.sym)))::bigint from biz_holdings h where h.user_id = w.user_id), 0)
    + coalesce((select sum(greatest(0, f.margin + biz_fx_pnl(f)))::bigint from biz_fx f where f.user_id = w.user_id), 0);
  delete from biz_holdings; delete from biz_fx;
  update biz_wallets set cash = cash / 100;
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
    'body', 'お金が1/100になって、新しいシーズンがはじまりました。称号・会社・馬・不動産はそのまま。今月の銀河王をめざそう！') from profiles;
  return json_build_object('ok', true, 'top', top);
end $function$
$before$
  then raise exception 'Season configuration changed. Recheck before applying.'; end if;
end $guard$;

CREATE OR REPLACE FUNCTION public.biz_season_end(p_id text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r record; k int := 0; top jsonb := '[]'::jsonb; gs int[] := array[100,60,40,20,20,20,20,20,20,20]; mon text := ltrim(substr(p_id, 5, 2), '0'); tname text;
begin
  perform pg_advisory_xact_lock(hashtext('biz_season'));
  if exists(select 1 from biz_seasons where id = p_id) then return json_build_object('ok', false, 'msg', 'done'); end if;
  -- Keep ranking, liquidation and savings consistent during a transfer.
  lock table biz_wallets, biz_bank, biz_holdings, biz_fx in share row exclusive mode;
  for r in select w.user_id, p.name, biz_networth(w.user_id) net from biz_wallets w join profiles p on p.id = w.user_id order by 3 desc limit 10 loop
    k := k + 1;
    tname := case when k = 1 then mon || '月の銀河王' when k <= 3 then mon || '月の大富豪 ' || k || '位' else mon || '月のトップ10' end;
    insert into am_titles(user_id, tid) values (r.user_id, 'ss_' || p_id || '_' || k) on conflict do nothing;
    insert into ac_wallet(user_id) values (r.user_id) on conflict do nothing;
    update ac_wallet set coins = coins + gs[k] where user_id = r.user_id;
    insert into notifications(user_id, kind, actor, payload) values (r.user_id, 'am_news', null, jsonb_build_object('title', '🏆 ' || mon || '月シーズン ' || k || '位！', 'body', '限定称号「' || tname || '」と ' || gs[k] || 'G をもらいました'));
    top := top || jsonb_build_array(jsonb_build_object('rank', k, 'id', r.user_id, 'name', r.name, 'net', r.net));
  end loop;
  update biz_wallets w set cash = w.cash + coalesce((select sum(floor(h.qty * biz_yen(h.sym)))::bigint from biz_holdings h where h.user_id = w.user_id), 0)
    + coalesce((select sum(greatest(0, f.margin + biz_fx_pnl(f)))::bigint from biz_fx f where f.user_id = w.user_id), 0);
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
select cron.schedule('biz_season_jst_2027', '0,2 15 28-31 * *', $job$
  select public.biz_season_tick() where extract(day from (now() at time zone 'Asia/Tokyo')) = 1;
$job$);
