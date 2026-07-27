# Análise de Requisitos: AppCar (Caronas UFRJ)
**Padrão de Qualidade: Fluxo Consultoria**

---

## 🎯 1. User Stories (Histórias de Usuário & Jornadas)

### 🚗 Jornada do Motorista

* **US01 - Cadastro de Perfil e Veículo com Centro Habitual**
  * **Como** Motorista da UFRJ,
  * **Quero** cadastrar meu CPF, e-mail institucional, número de WhatsApp, chave PIX, meu **Centro/Prédio Habitual no Fundão** (ex: CT, CCMN, CCS, CLA) e meus veículos (modelo, cor, placa e capacidade),
  * **Para que** os passageiros reconheçam meu carro no ponto de encontro e o app saiba meu local padrão de saída no campus.

* **US02 - Publicação de Carona com Rota em Mapa Interativo (Polyline)**
  * **Como** Motorista,
  * **Quero** definir meu destino final (em qualquer bairro do RJ/Niterói) e visualizar o trajeto desenhado no mapa interativo com o desenho da rota (Polyline),
  * **Para que** o aplicativo saiba exatamente o caminho que vou percorrer e exiba visualmente meu trajeto para os passageiros.

* **US03 - Gestão Automática de Vagas e Fila de Espera**
  * **Como** Motorista,
  * **Quero** que o aplicativo feche a oferta automaticamente ao atingir o limite de vagas e aloque automaticamente o próximo passageiro da fila de espera em caso de cancelamento,
  * **Para que** eu não precise gerenciar vagas manualmente e não perca contribuições com cancelamentos de última hora.

* **US04 - Confirmação de Contribuição / PIX**
  * **Como** Motorista,
  * **Quero** visualizar a lista de passageiros confirmados com seus status de pagamento e poder marcar como "PIX Recebido",
  * **Para que** eu tenha controle financeiro do rateio da gasolina sem precisar conferir extratos manualmente durante a viagem.

---

### 🚶 Jornada do Passageiro (Usuário)

* **US05 - Autenticação de Comunidade Segura**
  * **Como** Estudante / Servidor da UFRJ,
  * **Quero** criar uma conta vinculada exclusivamente ao meu CPF e e-mail institucional (`@...ufrj.br` ou `@poli.ufrj.br`),
  * **Para que** a plataforma garanta a unicidade do meu cadastro (evitando contas duplicadas) e total segurança na comunidade.

* **US06 - Busca e Matching Espacial por Proximidade de Rota**
  * **Como** Passageiro,
  * **Quero** pesquisar um local de desembarque (ex: *Rio Design Barra*, *Ipanema*, *Icaraí-Niterói*, *Tijuca*) e o sistema verificar matematicamente se o ponto escolhido está no trajeto (Polilinha) do motorista,
  * **Para que** eu veja apenas as caronas que realmente passam na minha rota, independente de enums ou cadastros manuais de bairros.

* **US07 - Visualização da Rota no Mapa & ETA Personalizado**
  * **Como** Passageiro,
  * **Quero** abrir os detalhes da carona e ver o mapa do Rio de Janeiro com a rota traçada em destaque e o tempo estimado até meu ponto de desembarque,
  * **Para que** eu tenha certeza absoluta do caminho antes de reservar a vaga.

* **US08 - Pagamento Facilitado via PIX**
  * **Como** Passageiro,
  * **Quero** visualizar o código "PIX Copia e Cola" e o QR Code do motorista direto na tela da reserva concluída,
  * **Para que** eu faça a transferência da contribuição em segundos.

* **US09 - Cancelamento Responsável e Notificações**
  * **Como** Passageiro,
  * **Quero** poder cancelar minha vaga com antecedência e receber alertas caso o motorista altere o horário ou cancele a viagem,
  * **Para que** eu consiga me reorganizar com antecedência.

---

### 💬 🛡️ Jornada de Comunicação & Segurança

* **US10 - Chat em Tempo Real por Carona (Grupo de Viagem)**
  * **Como** Usuário (Motorista ou Passageiro confirmado),
  * **Quero** conversar no chat exclusivo daquela carona com envio instantâneo de mensagens e avisos de chegada/atraso,
  * **Para que** tenhamos alinhamento fluido sobre o ponto exato de embarque sem precisar criar grupos temporários no WhatsApp/Telegram.

* **US11 - Sistema Rígido de Denúncias e Moderação**
  * **Como** Usuário (Motorista ou Passageiro),
  * **Quero** denunciar qualquer conduta inadequada (assédio, falta de pagamento, agressão verbal, direção perigosa ou falta sem aviso) anexando descrição e prints de evidência,
  * **Para que** a equipe de moderação (Fluxo/Adms) possa suspender ou banir o CPF do infrator permanentemente da plataforma.

---

## 📐 2. Modelo Entidade-Relacionamento (MER)

### Entidades e Atributos

1. **`USUARIO`**
   * `id` (PK, UUID)
   * `nome` (String)
   * `cpf` (String, Único - Validação de CPF)
   * `email` (String, Único - Validação UFRJ)
   * `telefone` (String - WhatsApp)
   * `senha_hash` (String)
   * `foto_url` (String, Opcional)
   * `chave_pix` (String, Opcional)
   * `tipo_pix` (Enum: CPF, EMAIL, TELEFONE, ALEATORIA)
   * `ponto_padrao_id` (FK -> `PONTO_EMBARQUE.id`, Opcional)
   * `is_verified` (Boolean)
   * `is_banned` (Boolean, Default: false)
   * `created_at` (Timestamp)

2. **`VEICULO`**
   * `id` (PK, UUID)
   * `usuario_id` (FK -> `USUARIO.id`)
   * `modelo` (String - Ex: Onix)
   * `cor` (String - Ex: Prata)
   * `placa` (String)
   * `vagas_maximas` (Int)

3. **`PONTO_EMBARQUE`**
   * `id` (PK, UUID)
   * `nome` (String - Ex: Rio Design Barra, CCMN, Saens Peña, Icaraí)
   * `bairro` (String - Ex: Barra da Tijuca, Recreio, Ilha do Fundão, Niterói)
   * `referencia` (String, Opcional)
   * `latitude` (Float - Utilizado para cálculo de distância espacial)
   * `longitude` (Float - Utilizado para cálculo de distância espacial)

4. **`CARONA`**
   * `id` (PK, UUID)
   * `motorista_id` (FK -> `USUARIO.id`)
   * `veiculo_id` (FK -> `VEICULO.id`)
   * `origem_id` (FK -> `PONTO_EMBARQUE.id`)
   * `destino_id` (FK -> `PONTO_EMBARQUE.id`)
   * `rota_polyline` (Text - String codificada da polilinha da rota gerada pela API de mapas)
   * `tipo` (Enum: IDA, VOLTA)
   * `data_hora_saida` (Timestamp)
   * `vagas_totais` (Int)
   * `vagas_ocupadas` (Int)
   * `valor_contribuicao` (Decimal)
   * `observacoes` (Text)
   * `status` (Enum: DISPONIVEL, LOTADA, EM_ANDAMENTO, CONCLUIDA, CANCELADA)

5. **`RESERVA`**
   * `id` (PK, UUID)
   * `carona_id` (FK -> `CARONA.id`)
   * `passageiro_id` (FK -> `USUARIO.id`)
   * `desembarque_id` (FK -> `PONTO_EMBARQUE.id`, Opcional)
   * `tempo_estimado_min` (Int, Opcional)
   * `status` (Enum: CONFIRMADA, FILA_ESPERA, CANCELADA)
   * `pago` (Boolean)
   * `created_at` (Timestamp)

6. **`MENSAGEM`**
   * `id` (PK, UUID)
   * `carona_id` (FK -> `CARONA.id`)
   * `remetente_id` (FK -> `USUARIO.id`)
   * `conteudo` (Text)
   * `created_at` (Timestamp)

7. **`DENUNCIA`**
   * `id` (PK, UUID)
   * `denunciante_id` (FK -> `USUARIO.id`)
   * `denunciado_id` (FK -> `USUARIO.id`)
   * `carona_id` (FK -> `CARONA.id`, Opcional)
   * `categoria` (Enum: ASSEDIO, FALTA_PAGAMENTO, DIRECAO_PERIGOSA, AUSENCIA_SEM_AVISO, LINGUAGEM_INADEQUADA, OUTRO)
   * `descricao` (Text)
   * `evidencia_url` (String, Opcional)
   * `status` (Enum: PENDENTE, EM_ANALISE, PROCEDENTE, IMPROCEDENTE)
   * `created_at` (Timestamp)

8. **`AVALIACAO`**
   * `id` (PK, UUID)
   * `carona_id` (FK -> `CARONA.id`)
   * `avaliador_id` (FK -> `USUARIO.id`)
   * `avaliado_id` (FK -> `USUARIO.id`)
   * `nota` (Int - 1 a 5)
   * `comentario` (String, Opcional)

---

### Diagrama MER (Mermaid ERD)

```mermaid
erDiagram
    USUARIO ||--o{ VEICULO : "cadastra (1:N)"
    USUARIO }|--|| PONTO_EMBARQUE : "tem local habitual (N:1)"
    USUARIO ||--o{ CARONA : "oferece (1:N)"
    USUARIO ||--o{ RESERVA : "solicita (1:N)"

    PONTO_EMBARQUE ||--o{ CARONA : "origem/destino de (1:N)"
    PONTO_EMBARQUE ||--o{ RESERVA : "desembarque de (0:N)"

    CARONA ||--o{ RESERVA : "possui (1:N)"
    CARONA ||--o{ MENSAGEM : "contém (1:N)"

    CARONA {
        uuid id PK
        uuid motorista_id FK
        text rota_polyline
        datetime data_hora_saida
        enum status
    }

    PONTO_EMBARQUE {
        uuid id PK
        string nome
        string bairro
        float latitude
        float longitude
    }
```

---

## 🌐 3. Mapeamento de Ferramentas & APIs Externas

### 🗺️ A) Algoritmo de Matching Espacial (Point-to-Polyline) & Desenho da Rota no Mapa
* **Como funciona (Sem Enums Manuais):**
  1. **Geração da Rota (Motorista):** Ao criar a carona, o aplicativo chama a `Google Routes API` ou `Mapbox Directions API` passando a origem e o destino final. A API retorna a **`rota_polyline`** (o trajeto exato desenhado na malha viária do Rio, Niterói, Baixada, etc.).
  2. **Renderização no App:** O aplicativo exibe um componente de Mapa (`react-native-maps` com `MapView.Polyline`) mostrando a linha azul do caminho exato na tela.
  3. **Matching do Passageiro:** Quando o passageiro pesquisa um desembarque (ex: *Rio Design Barra*), o backend executa um cálculo geométrico simples (**Ponto-até-Polilinha / Haversine Distance**). Se a distância entre o ponto e a linha da rota for menor que 500 metros (ou dentro do raio configurado), o app confirma que a carona passa por lá!
  4. *Vantagem:* Escala infinitamente para **qualquer bairro ou cidade** (Zona Sul, Zona Norte, Niterói, Baixada) sem precisar cadastrar regras de trânsito na mão.

### ⏱️ B) API de Tempo Estimado por Passageiro (ETA Personalizado)
* **Google Distance Matrix / Routes API & Mapbox / OSRM**: Calcula o tempo exato em minutos da origem até a coordenada geográfica específica da parada do passageiro.

---

## 📋 Próximos Passos (Fluxo Workflow)

1. [x] **User Stories Mapeadas (Com Algoritmo Espacial Polyline e Mapa Interativo)**
2. [x] **Modelo Entidade-Relacionamento (MER) Scalable (com `rota_polyline` e `latitude/longitude` internas)**
3. [ ] **Conversão do MER para o `schema.prisma` definitivo do NestJS**
4. [ ] **Setup Inicial do Repositório (`AppCar-Mobile` e `AppCar-Back`)**
