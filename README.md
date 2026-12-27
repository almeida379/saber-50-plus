# Saber 50+

Plataforma web acadêmica da Silver Economy — UNINASSAU Aracaju. O front-end usa React; a API segue MVC com Java, Spring Boot e Hibernate; PostgreSQL é o banco relacional. A modelagem separa usuários, municípios, habilidades, publicações, cursos, aulas e interações.

![Tela inicial do Saber 50+, em modo demonstração](docs/explorar.png)

Desenvolvido por **Felipe Almeida** ([@almeida379](https://github.com/almeida379)).

## Stack

- React 19, Vite 8 e React Router 7.
- Java 21, Spring Boot 3.5 e Spring Security.
- Hibernate/JPA, Flyway e PostgreSQL 17.
- CSS responsivo próprio e Lucide React.

## Executar localmente

Requisitos: Node.js 22.12+ (ou 24+), Java 21+ e Docker com Compose. O Maven não precisa ser instalado: o projeto inclui o Maven Wrapper (`./mvnw`).

1. Instale as dependências do front-end: `npm ci`.
2. Crie o arquivo privado de configuração do banco: `cp backend/.env.example backend/.env`. Edite `DB_PASSWORD` e troque o valor de exemplo por uma senha aleatória exclusiva. Não compartilhe nem faça commit desse arquivo.
3. Inicie o PostgreSQL na pasta `backend`: `docker compose --env-file .env up -d postgres`. A porta do banco fica restrita a `127.0.0.1`.
4. Na mesma pasta, carregue as variáveis para a API e inicie Spring Boot:

   ```sh
   set -a
   . ./.env
   set +a
   ./mvnw spring-boot:run
   ```

   Flyway cria o esquema e o Hibernate valida as entidades. O banco precisa estar saudável antes de iniciar a API.

5. Em outro terminal, na raiz do projeto: `cp .env.example .env.local` e execute `npm run dev`. O Vite encaminha `/api` e `/media` para a API local.

Para demonstração da interface sem API, execute `npm run dev:demo`. Esse modo usa conteúdo fictício e guarda somente o estado da demonstração em `localStorage`; ele não cria contas reais nem salva senhas, e não deve receber dados pessoais reais.

Para gerar o front-end de produção, execute `npm run build`. A saída fica em `dist/`.

## Acessibilidade para o público 50+

- Texto principal em 17px; nenhum texto de leitura abaixo de 14px.
- Botão **Aa** em todas as telas (inclusive login e cadastro): aumenta a letra em até 137,5% e ativa o modo de alto contraste. A preferência fica salva no navegador.
- Botões e alvos de toque com pelo menos 44px de altura.
- Página em `lang="pt-BR"`, link "pular para o conteúdo", foco visível no teclado, rótulos e mensagens de erro ligados aos campos (`aria-describedby`, `aria-invalid`) e respeito a `prefers-reduced-motion`.

## Segurança e privacidade implementadas

- Sessões do servidor em cookie `HttpOnly`, `SameSite=Strict` e `Secure` por padrão; somente o exemplo local desativa `Secure` para HTTP.
- Proteção CSRF para operações que alteram dados, CORS com origem exata configurável, expiração de sessão e troca do identificador de sessão no login.
- Senhas guardadas como hash BCrypt de custo 12. O navegador não armazena senha, token de sessão ou credencial Google.
- DTOs com limites e validação de campos; respostas de erro genéricas; sem stack trace, senha, e-mail ou hash nas respostas públicas.
- Cabeçalhos de segurança, HSTS em HTTPS, CSP para respostas da API, cache `no-store` em respostas autenticadas e limite local de tentativas de autenticação.
- Upload de imagens JPG/PNG limitado a 1,2 MB e 12 megapixels, reprocessado para remover metadados e salvo fora da pasta pública do front-end. Os arquivos recebem nomes aleatórios e só o caminho `/media/...` é exposto.
- Tamanho declarado de requisição limitado a 1,5 MB na API. O proxy de produção também deve rejeitar corpos muito grandes e requisições chunked acima do limite.
- Imagens e fontes da interface vêm do próprio projeto. As imagens de terceiros não são carregadas automaticamente. Os links de material externo só são abertos por ação explícita e usam HTTPS.
- Segredos ficam em variáveis de ambiente; arquivos `.env` e artefatos de compilação estão ignorados pelo Git. `backend/.env.example` contém apenas um marcador, não uma senha de uso real.
- As consultas usam parâmetros do Spring Data JPA; chaves estrangeiras, índices e restrições únicas protegem os relacionamentos e impedem interações duplicadas.

## Limites para uma implantação pública

Não existe garantia de que uma aplicação seja impossível de invadir. Antes de publicar na internet, configure HTTPS no proxy reverso, `SESSION_COOKIE_SECURE=true`, `APP_ORIGIN` com o domínio exato, segredo forte fora do repositório, usuário de banco com privilégios mínimos, backups testados, atualização de dependências, observabilidade, limite do corpo HTTP e limite de requisições no proxy/WAF. O limitador de tentativas incluído na API é local a um processo; ele não substitui o controle no gateway em uma implantação distribuída.

Google OAuth e envio de e-mail para redefinição de senha não estão conectados: a interface informa isso, e a API responde como não configurada sem alegar que um e-mail foi enviado. O armazenamento de mídia está no disco local; produção deve usar volume persistente com backup e acesso restrito ou serviço de mídia próprio.

## Rotas do front-end

| Rota | Tela |
| --- | --- |
| `/entrar` | Login por sessão da API |
| `/cadastro` | Cadastro |
| `/recuperar-senha` | Solicitação de recuperação (provedor ainda não configurado) |
| `/explorar` | Busca, filtros, categorias, cursos e projetos |
| `/criar` | Criar curso ou projeto e salvar rascunho |
| `/criar?edit=:id` | Editar publicação própria |
| `/publicacao/:id` | Detalhes, curtidas, comentários e participação |
| `/perfil` | Editar perfil, conteúdos, inscrições e rascunhos |
| `/perfil/:userId` | Perfil público da comunidade |
| `/atividades` | Participações e histórico pessoal |

As telas de conteúdo exigem uma sessão válida. Todos os dados mutáveis da API são associados ao usuário autenticado no servidor; a API não confia em identificadores de usuário enviados pelo navegador.

## Arquitetura (MVC)

- **Model**: entidades em `model/`, persistidas pelo Hibernate no PostgreSQL. Os repositórios em `repository/` fazem o acesso a dados.
- **View**: a interface em React (`src/`), que exibe os dados recebidos da API.
- **Controller**: classes em `controller/`, que recebem as requisições, chamam a camada `service/` e devolvem DTOs (`dto/`).


```text
src/
  components/       navegação, cards, campos e estados reutilizáveis
  context/          sessão e estado compartilhado da interface
  data/             conteúdo fictício exclusivo do modo demonstração
  pages/            telas do React Router
  services/         cliente REST e serviços por domínio
  styles/           tokens, componentes e responsividade
backend/src/main/java/br/edu/uninassau/saber50/
  controller/       Controller (MVC): recebe as requisições HTTP e devolve JSON
  model/            Model (MVC): entidades JPA/Hibernate mapeadas para o PostgreSQL
  service/          regras de negócio usadas pelos controllers
  repository/       acesso a dados com Spring Data JPA
  dto/              objetos de entrada e saída da API, com validação
  exception/        erros da aplicação e tratamento global de exceções
  security/         sessão, CSRF, CORS, cabeçalhos e limite de tentativas
backend/src/main/resources/db/migration/
  V1__normalized_schema.sql
  V2__seed_categories.sql
```

## Endpoints REST

Todos os endpoints `/api` são same-origin. Login, cadastro e recuperação são as únicas operações públicas; conteúdos e perfis da comunidade exigem sessão. Operações `POST`, `PUT`, `PATCH` e `DELETE` também exigem o token CSRF retornado por `GET /api/auth/csrf`.

| Área | Endpoints |
| --- | --- |
| Autenticação | `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/logout`, `GET /api/auth/csrf`, `POST /api/auth/password-reset` |
| Perfil | `GET /api/users/me`, `PATCH /api/users/me`, `GET /api/users/{id}`, `GET /api/users/{id}/publications` |
| Publicações | `GET /api/publications`, `GET /api/publications/{id}`, `POST /api/publications`, `PUT /api/publications/{id}`, `DELETE /api/publications/{id}` |
| Interações | `POST /api/publications/{id}/likes`, `GET/POST /api/publications/{id}/comments`, `DELETE /api/publications/{id}/comments/{commentId}` |
| Participação | `POST /api/publications/{id}/enrollments`, `DELETE /api/publications/{id}/enrollments/me`, `POST /api/publications/{id}/interests`, `DELETE /api/publications/{id}/interests/me`, `GET /api/enrollments/me`, `GET /api/activities/me`, `GET /api/users/me/interactions` |
| Mídia | `POST /api/media` |

## Validações executadas

```sh
npm run build
npm audit
cd backend && ./mvnw test
```

O teste de inicialização completo do banco requer PostgreSQL ativo; as migrações Flyway e a validação de esquema Hibernate são executadas quando a API inicia.
