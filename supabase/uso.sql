-- =====================================================================
-- USO DO PLANO GRATUITO — consulta SÓ DE LEITURA (não altera nada).
-- Rodar no SQL Editor do Supabase sempre que quiser conferir o espaço.
-- Limites e níveis de alerta: ver "Capacidade e custos" no CLAUDE.md.
-- O tráfego de saída (egress) NÃO aparece aqui: ver Organization → Usage.
-- =====================================================================

-- 1) Resumo: banco, usuários, projetos e fotos
select
  pg_size_pretty(pg_database_size(current_database()))                        as banco_total,
  round(pg_database_size(current_database()) * 100.0 / (500 * 1024 * 1024), 1) as pct_de_500mb,
  (select count(*) from auth.users)                                           as usuarios,
  (select count(*) from public.projetos where excluido_em is null)            as projetos_ativos,
  (select count(*) from public.projetos where excluido_em is not null)        as na_lixeira,
  (select pg_size_pretty(avg(pg_column_size(dados))::bigint)
     from public.projetos where excluido_em is null)                          as media_por_projeto,
  (select pg_size_pretty(max(pg_column_size(dados))::bigint)
     from public.projetos)                                                    as maior_projeto,
  (select count(*) from public.projetos p,
     jsonb_array_elements_text(coalesce(p.dados -> 'imgs', '[]'::jsonb)) f
     where p.excluido_em is null)                                             as qtd_fotos,
  (select pg_size_pretty(coalesce(sum(length(f)), 0)::bigint) from public.projetos p,
     jsonb_array_elements_text(coalesce(p.dados -> 'imgs', '[]'::jsonb)) f
     where p.excluido_em is null)                                             as fotos_total,
  (select count(*) from public.auditoria)                                     as eventos_auditoria;

-- 2) Espaço por tabela
select relname                                   as tabela,
       n_live_tup                                as linhas,
       pg_size_pretty(pg_total_relation_size(relid)) as tamanho
from pg_stat_user_tables
where schemaname = 'public'
order by pg_total_relation_size(relid) desc;
