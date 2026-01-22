# Leidy Cleaner - Backend API

Backend da aplicação Leidy Cleaner, uma plataforma de limpeza residencial que conecta clientes a profissionais de limpeza.

## Tecnologias

- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **SQLite3** - Banco de dados
- **JWT** - Autenticação
- **bcryptjs** - Hash de senhas
- **express-validator** - Validação de dados

## Instalação

1. Instalar dependências:
```bash
npm install
```

2. Configurar variáveis de ambiente:
   - Copie o arquivo `.env.example` para `.env`
   - Configure as variáveis necessárias

3. Iniciar o servidor:
```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

O servidor iniciará na porta 3001 por padrão.

## Estrutura do Banco de Dados

### Tabelas

- **users** - Usuários do sistema (clientes, cleaners, admin)
- **cleaner_profiles** - Perfis dos profissionais de limpeza
- **client_profiles** - Perfis dos clientes
- **cleanings** - Solicitações de limpeza
- **payments** - Pagamentos
- **reviews** - Avaliações
- **withdrawals** - Saques dos cleaners
- **rewards** - Sistema de recompensas
- **fines** - Multas
- **payment_settings** - Configurações de pagamento
- **regular_jobs** - Trabalhos regulares
- **automatic_payments** - Pagamentos automáticos

## API Endpoints

### Autenticação

#### POST /api/auth/register
Registra um novo usuário.

**Body:**
```json
{
  "name": "João Silva",
  "email": "joao@email.com",
  "password": "senha123",
  "user_type": "client",
  "phone": "11999999999"
}
```

#### POST /api/auth/login
Faz login do usuário.

**Body:**
```json
{
  "email": "joao@email.com",
  "password": "senha123"
}
```

#### GET /api/auth/me
Retorna dados do usuário logado (requer autenticação).

### Usuários

#### GET /api/users
Lista todos os usuários (apenas admin).

#### GET /api/users/:id
Retorna usuário específico.

#### PUT /api/users/:id
Atualiza dados do usuário.

#### DELETE /api/users/:id
Deleta usuário (apenas admin).

### Limpezas

#### GET /api/cleanings
Lista limpezas do usuário logado.

#### GET /api/cleanings/:id
Retorna limpeza específica.

#### POST /api/cleanings
Cria nova solicitação de limpeza.

**Body:**
```json
{
  "service_type": "Limpeza residencial",
  "scheduled_date": "2024-01-20",
  "scheduled_time": "14:00",
  "address": "Rua das Flores, 123",
  "description": "Limpeza completa da casa",
  "estimated_hours": 3,
  "price": 120.00
}
```

#### PUT /api/cleanings/:id
Atualiza status da limpeza.

#### DELETE /api/cleanings/:id
Cancela limpeza.

### Pagamentos

#### GET /api/payments
Lista pagamentos do usuário.

#### GET /api/payments/:id
Retorna pagamento específico.

#### POST /api/payments
Cria novo pagamento.

#### PUT /api/payments/:id/status
Atualiza status do pagamento (apenas admin).

#### GET /api/payments/stats/summary
Retorna estatísticas de pagamentos (apenas admin).

## Funcionalidades Totais do Programa

A plataforma Leidy Cleaner oferece as seguintes funcionalidades principais:

- **Registro e Autenticação**: Cadastro de usuários (clientes, profissionais de limpeza e administradores) com validação e segurança.
- **Gerenciamento de Perfis**: Perfis detalhados para clientes e cleaners, incluindo informações pessoais e profissionais.
- **Solicitações de Limpeza**: Criação, agendamento e gerenciamento de serviços de limpeza residencial.
- **Sistema de Pagamentos**: Processamento de pagamentos, métodos de pagamento e estatísticas.
- **Avaliações e Feedback**: Sistema de reviews para avaliar serviços.
- **Saques e Recompensas**: Funcionalidades para cleaners retirarem ganhos e participarem de programas de recompensas.
- **Multas e Controle**: Aplicação de multas por violações e configurações de pagamento.
- **Trabalhos Regulares e Pagamentos Automáticos**: Suporte a serviços recorrentes e pagamentos programados.
- **Painel Administrativo**: Ferramentas para administradores gerenciarem usuários, limpezas e pagamentos.
- **Notificações e Suporte**: Integração com WhatsApp e sistema de suporte.

## Funções Auxiliares

O backend inclui várias funções auxiliares para facilitar o desenvolvimento e manutenção:

- **Validação de Dados**: Uso de `express-validator` para validar entradas de formulários e APIs.
- **Hash de Senhas**: Função para criptografar senhas com `bcryptjs` antes de armazenar no banco.
- **Geração de Tokens JWT**: Criação e verificação de tokens para autenticação segura.
- **Cálculo de Preços**: Utilitários para calcular custos de serviços baseados em horas e tipo de limpeza.
- **Envio de Notificações**: Funções para integrar com WhatsApp e enviar mensagens automáticas.
- **Manipulação de Datas**: Helpers para agendamento e formatação de datas/horas.
- **Controle de Acesso**: Middleware para verificar roles de usuário (client, cleaner, admin).
- **Estatísticas e Relatórios**: Funções para gerar resumos de pagamentos, limpezas e usuários.

## Autenticação

A API usa JWT (JSON Web Tokens) para autenticação. Para acessar endpoints protegidos:

1. Faça login ou registre-se para obter um token
2. Inclua o token no header das requisições:
```
Authorization: Bearer <seu-token-jwt>
```

## Validação

A API usa express-validator para validar dados de entrada. Erros de validação retornam status 400 com detalhes dos erros.

## Tratamento de Erros

- **400** - Dados inválidos
- **401** - Não autorizado
- **403** - Acesso negado
- **404** - Recurso não encontrado
- **500** - Erro interno do servidor

## Desenvolvimento

Para desenvolvimento, use:
```bash
npm run dev
```

Isso iniciará o servidor com nodemon para recarregamento automático.

## Produção

Para produção:
1. Configure `NODE_ENV=production` no arquivo `.env`
2. Execute `npm start`
3. Configure um proxy reverso (nginx, etc.) para servir o frontend estático

## Segurança

- Senhas são hasheadas com bcryptjs
- JWT tokens expiram em 7 dias
- Validação rigorosa de entrada
- Controle de acesso baseado em roles (client, cleaner, admin)