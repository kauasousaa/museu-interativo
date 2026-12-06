# Museu Gamificado da Evolução do Software

Projeto Integrador 2026/2 — SENAI FATESG — Engenharia de Software, 6º período.

Equipe: Kauã Sousa, Pedro Henrique Maximo, Luiza Mel e Julia Inacio.

Abordagem: Museu Gamificado. Eixo: Software.

O visitante cria uma sessão, monta o personagem e percorre cinco eras. Em cada era há um desafio e uma prova. Acertos, conteúdos abertos e o progresso ficam gravados na API para consulta posterior.

## Executar

São dois processos. A API primeiro.

### API (Spring Boot)

```bash
cd backend
./mvnw spring-boot:run
```

No Windows: `.\mvnw.cmd spring-boot:run`

Sobe em `http://localhost:8080`. O banco H2 fica no arquivo `backend/data/museudb`.

Console: `http://localhost:8080/h2-console`

- JDBC URL: `jdbc:h2:file:./data/museudb`
- usuário: `sa`
- senha: em branco

### Jogo (React + TypeScript)

```bash
cd web
npm install
npm run dev
```

Sobe em `http://localhost:5173` e também no IP da máquina, para abrir no celular na mesma rede. O Vite encaminha `/api` para a porta 8080.

No celular, o navegador mostra setas, **Pular** e **Entrar** no lugar do teclado. Login, personagem, provas e a roleta já usam toque.

### Celular pelo Expo Go

O app em `mobile/` é React Native com TypeScript. Ele abre o mesmo jogo numa WebView, então o Expo Go e o navegador jogam a mesma versão.

No computador, com a API e o `npm run dev` no ar:

```bash
cd mobile
npm install
npx expo start
```

No celular, abra o Expo Go e leia o QR code. O app usa o mesmo IP do Expo na porta 5173. Celular e computador precisam estar na mesma rede Wi-Fi.

Se a porta ou o IP forem outros, defina `EXPO_PUBLIC_JOGO_URL` (por exemplo `http://192.168.0.10:5173`) antes do `npx expo start`.

## Endpoints

| Método | Caminho | Uso |
|---|---|---|
| POST | `/api/sessoes` | Cria a sessão. Grava `SESSAO_INICIADA`. Resposta 201. Nome repetido: 409. |
| GET | `/api/sessoes/{codigo}/aparencia` | Lê o personagem. 404 se a sessão não existe. |
| PUT | `/api/sessoes/{codigo}/aparencia` | Salva o personagem. Grava `PERSONAGEM_SALVO`. |
| POST | `/api/sessoes/{codigo}/interacoes` | Grava uma interação. Resposta 201. Corpo inválido: 400. |
| GET | `/api/sessoes/{codigo}/interacoes` | Lista as interações da sessão, da mais antiga para a mais nova. |
| GET | `/api/sessoes/{codigo}/progresso` | Eras concluídas (`FASE_CONCLUIDA`), moedas ganhas e se a jornada fechou. |

Corpo de `POST /interacoes`:

```json
{
  "tipoEvento": "DESAFIO_RESPONDIDO",
  "tela": "PRIMORDIOS",
  "detalhe": "Quem escreveu o primeiro programa de computador?",
  "resposta": "Ada Lovelace",
  "acertou": true,
  "pontos": 1
}
```

`tipoEvento`: `PERIODO_ACESSADO`, `EIXO_ACESSADO`, `CONTEUDO_ABERTO`, `FASE_INICIADA`, `FASE_CONCLUIDA`, `DESAFIO_RESPONDIDO`, `PORTAL_ATRAVESSADO`, `SESSAO_INICIADA`, `PERSONAGEM_SALVO`.

`CONTEUDO_ABERTO` exige `detalhe`. `DESAFIO_RESPONDIDO` exige `resposta` e `acertou`. `pontos` não pode ser negativo. `tela` é a fase (`PRIMORDIOS`, `FUNDACAO`, `EXPANSAO`, `INTERNET`, `ERA_DIGITAL`) ou o nome da tela (`lobby`).

## Modelo de dados da interação

Tabela `interacao`, só recebe linhas novas:

| Campo | Significado |
|---|---|
| sessao_id | Sessão do visitante |
| ocorrido_em | Data e hora do evento |
| tipo_evento | O que aconteceu |
| eixo | Neste museu, `SOFTWARE` |
| tela | Fase ou tela |
| detalhe | Conteúdo aberto ou enunciado |
| resposta | O que o jogador respondeu |
| acertou | Se a resposta estava certa |
| pontos | Pontos daquela ação |

O código da sessão aparece na tela "O que você aprendeu", no saguão. Com ele dá para consultar `GET /api/sessoes/{codigo}/interacoes` ou a tabela no H2.

## Onde os paradigmas aparecem

- Orientação a objetos no backend: `EntidadeBase` é herdada pelas entidades. `Desafio` é abstrato e `avaliar` é polimórfico; `DesafioPortal` corrige a resposta sem o chamador conhecer a classe concreta.
- Encapsulamento: o progresso da fase só muda por `iniciar` e `concluir`. Uma fase concluída não reabre.
- A API separa controller, service, repository e mapper.
- No jogo, a interface é declarativa (componentes React). O estado da visita usa `useState` e `useEffect`. Carteira, provas e registro de eventos tratam dados sem alterá-los no lugar.

## Testes

```bash
cd backend
./mvnw test
```

Há testes de unidade de `Interacao.visita` e de `ProgressoFase`.
