# PIT STOP · Portal do Colaborador

Site para uso dos colaboradores do setor PIT STOP.  
Conecta ao mesmo Supabase do site de gestão.

---

## Funcionalidades

| Aba | O que faz |
|-----|-----------|
| **Pausas** | Visualiza os horários de pausa do dia. Destaca a pausa do colaborador logado e mostra qual é a próxima. |
| **Aniversários** | Exibe aniversariantes do mês com destaque para os próximos 7 dias e para o dia de hoje. |
| **Folgas** | Colaborador vê as ausências da equipe e pode solicitar folga ou troca de horário. |
| **Avisos** | Avisos criados no site de gestão aparecem aqui. O colaborador marca "lido" e isso é registrado no Supabase (visível no site de gestão). |
| **Links Úteis** | Links de FAQ, manuais etc. gerenciados pela gestão na tabela `links_uteis`. |

---

## Tabelas Supabase necessárias

As tabelas `colaboradores`, `pausas` e `folgas` já existem no seu projeto.  
Você precisa criar as **três novas** abaixo:

### 1. `avisos`
```sql
create table avisos (
  id          uuid primary key default gen_random_uuid(),
  titulo      text not null,
  mensagem    text,
  canal       text default 'Avisos',
  criado_em   timestamptz default now(),
  criado_por  text,
  lidos_count int default 0
);
```

### 2. `avisos_lidos`
```sql
create table avisos_lidos (
  id               uuid primary key default gen_random_uuid(),
  aviso_id         uuid references avisos(id) on delete cascade,
  colaborador_nome text not null,
  lido_em          timestamptz default now(),
  unique (aviso_id, colaborador_nome)
);
```

### 3. `folga_solicitacoes`
```sql
create table folga_solicitacoes (
  id               uuid primary key default gen_random_uuid(),
  colaborador_nome text not null,
  tipo             text default 'folga',   -- 'folga' | 'ferias' | 'troca'
  data_inicio      date not null,
  data_fim         date,
  motivo           text,
  status           text default 'pendente', -- 'pendente' | 'aprovada' | 'recusada'
  criado_em        timestamptz default now()
);
```

### 4. `links_uteis`
```sql
create table links_uteis (
  id       uuid primary key default gen_random_uuid(),
  titulo   text not null,
  descricao text,
  url      text not null,
  icone    text default '🔗',
  ordem    int default 0
);
```

---

## Como publicar avisos (fluxo)

1. No site de gestão, ao disparar um aviso pelo Discord, **insira também na tabela `avisos`** (título + mensagem + canal).
2. O portal do colaborador lista esses avisos automaticamente.
3. Cada colaborador clica em "Marcar como lido" → registro vai para `avisos_lidos`.
4. No site de gestão você pode ver quantos leram via `lidos_count`.

---

## Deploy

O site é 100% estático (HTML + CSS + JS). Basta hospedar os 3 arquivos:
- `index.html`
- `colaborador.css`
- `colaborador.js`

**Vercel**: arraste a pasta ou conecte o repositório.  
**Netlify**: mesmo processo — drag & drop da pasta.

---

## Permissões RLS (Row Level Security)

Se o Supabase tiver RLS ativo, libere as políticas `SELECT` e `INSERT` nas tabelas novas para a chave anon:

```sql
-- Avisos: leitura pública
alter table avisos enable row level security;
create policy "leitura_publica" on avisos for select using (true);

-- Avisos lidos: leitura e inserção
alter table avisos_lidos enable row level security;
create policy "leitura_publica" on avisos_lidos for select using (true);
create policy "insercao_publica" on avisos_lidos for insert with check (true);

-- Folga solicitações: leitura e inserção
alter table folga_solicitacoes enable row level security;
create policy "leitura_publica" on folga_solicitacoes for select using (true);
create policy "insercao_publica" on folga_solicitacoes for insert with check (true);

-- Links úteis: leitura pública
alter table links_uteis enable row level security;
create policy "leitura_publica" on links_uteis for select using (true);
```
