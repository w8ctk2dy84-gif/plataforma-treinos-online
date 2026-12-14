# 🗄️ Setup do Supabase - Plataforma Tropa do Cunha Fitness

## Credenciais Já Configuradas ✅

```
Project URL: https://exvjyjkhhsdmwknbxggw.supabase.co
Anon Key: sb_publishable_71fkjOCo9Zi2yM-2utl8yg_Ur1pGno5
```

---

## 📊 Criar Tabelas Necessárias

Acesse seu Supabase e vá em **SQL Editor**. Cole e execute cada SQL abaixo:

### 1️⃣ Tabela de Usuários

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  instagram VARCHAR(255),
  birth_date DATE,
  plan VARCHAR(50) DEFAULT 'free',
  is_paid BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 2️⃣ Tabela de Respostas do Questionário

```sql
CREATE TABLE quiz_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  quiz_type VARCHAR(50) NOT NULL,
  question_number INT,
  question_text TEXT,
  answer_text TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, quiz_type, question_number)
);
```

### 3️⃣ Tabela de Exercícios

```sql
CREATE TABLE exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  difficulty VARCHAR(50),
  muscle_groups TEXT[],
  video_drive_id VARCHAR(255),
  instructions TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 4️⃣ Tabela de Treinos Personalizados

```sql
CREATE TABLE personalized_workouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week_number INT,
  day_number INT,
  exercise_id UUID NOT NULL REFERENCES exercises(id),
  sets INT DEFAULT 3,
  reps INT DEFAULT 10,
  rest_seconds INT DEFAULT 60,
  notes TEXT,
  completed BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 5️⃣ Tabela de Pagamentos

```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stripe_payment_id VARCHAR(255) UNIQUE,
  amount DECIMAL(10, 2),
  plan VARCHAR(50),
  currency VARCHAR(10) DEFAULT 'BRL',
  status VARCHAR(50) DEFAULT 'pending',
  paid_at TIMESTAMP,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔐 Configurar Políticas de Acesso (RLS)

Vá em **Authentication** → **Policies** e ative Row Level Security:

### Para tabela `users`:
```sql
CREATE POLICY "Users can view their own data"
ON users FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update their own data"
ON users FOR UPDATE
USING (auth.uid() = id);
```

### Para tabela `quiz_responses`:
```sql
CREATE POLICY "Users can view their own responses"
ON quiz_responses FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own responses"
ON quiz_responses FOR INSERT
WITH CHECK (auth.uid() = user_id);
```

### Para tabela `personalized_workouts`:
```sql
CREATE POLICY "Users can view their own workouts"
ON personalized_workouts FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own workouts"
ON personalized_workouts FOR UPDATE
USING (auth.uid() = user_id);
```

---

## ✅ Próximos Passos

1. ✅ Tabelas criadas
2. ⏳ Integrar Stripe para pagamento
3. ⏳ Integrar Google Drive API para vídeos
4. ⏳ Testar fluxo completo

---

## 🧪 Como Testar

Depois de criar as tabelas, você pode testar no SQL Editor do Supabase:

```sql
-- Inserir usuário teste
INSERT INTO users (email, name, phone, instagram, birth_date, plan)
VALUES ('teste@email.com', 'Carlos Cunha', '61999914088', '@carloscunha', '1990-01-01', 'free');

-- Ver usuários
SELECT * FROM users;

-- Inserir exercício
INSERT INTO exercises (name, description, category, difficulty)
VALUES ('Supino Reto', 'Exercício de peito', 'musculacao', 'intermediario');

-- Ver exercícios
SELECT * FROM exercises;
```

---

## 📚 Documentação
- [Supabase Docs](https://supabase.com/docs)
- [Supabase SQL Editor](https://supabase.com/docs/guides/database)

---

**Status:** ✅ Supabase configurado e pronto!
