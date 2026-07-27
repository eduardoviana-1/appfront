# 🎨 MER Visual & User Stories: AppCar (Caronas UFRJ)
> **Padrão de Apresentação e Arquitetura: Fluxo Consultoria**

---

## 🗺️ 1. Diagrama MER (Modelo Entidade-Relacionamento)

```mermaid
erDiagram
    USUARIO ||--o{ VEICULO : "cadastra (1:N)"
    USUARIO }|--|| PONTO_EMBARQUE : "local habitual (N:1)"
    USUARIO ||--o{ CARONA : "oferece motorista (1:N)"
    USUARIO ||--o{ RESERVA : "solicita passageiro (1:N)"
    USUARIO ||--o{ MENSAGEM : "envia no chat (1:N)"
    USUARIO ||--o{ DENUNCIA : "reporta ou é reportado (1:N)"
    USUARIO ||--o{ AVALIACAO : "realiza avaliação (1:N)"

    PONTO_EMBARQUE ||--o{ CARONA : "ponto origem/destino (1:N)"
    PONTO_EMBARQUE ||--o{ RESERVA : "ponto desembarque (0:N)"

    VEICULO ||--o{ CARONA : "utilizado na corrida (1:N)"

    CARONA ||--o{ RESERVA : "recebe reservas (1:N)"
    CARONA ||--o{ MENSAGEM : "possui chat de grupo (1:N)"
    CARONA ||--o{ DENUNCIA : "origem da denúncia (0:N)"
    CARONA ||--o{ AVALIACAO : "gera avaliações (1:N)"

    USUARIO {
        uuid id PK
        string nome
        string cpf UK "Unicidade de Pessoa Física"
        string email UK "Validação institucional UFRJ"
        string telefone "WhatsApp para contato"
        string senha_hash
        string foto_url
        string chave_pix
        enum tipo_pix "CPF | EMAIL | TELEFONE | ALEATORIA"
        uuid ponto_padrao_id FK "Centro Habitual (CT, CCMN, CCS...)"
        boolean is_verified
        boolean is_banned "Bloqueio por CPF"
        timestamp created_at
    }

    VEICULO {
        uuid id PK
        uuid usuario_id FK
        string modelo "Ex: Onix 1.0"
        string cor "Ex: Prata"
        string placa "Placa do carro"
        int vagas_maximas "Ex: 4"
    }

    PONTO_EMBARQUE {
        uuid id PK
        string nome "Ex: Bloco A do CT, Saens Peña, Rio Design"
        string bairro "Ex: Ilha do Fundão, Tijuca, Barra"
        string referencia "Ex: Em frente ao Parklet"
        float latitude "Geocoding para cálculo espacial"
        float longitude "Geocoding para cálculo espacial"
    }

    CARONA {
        uuid id PK
        uuid motorista_id FK
        uuid veiculo_id FK
        uuid origem_id FK
        uuid destino_id FK
        text rota_polyline "Polilinha codificada da rota no mapa"
        enum tipo "IDA | VOLTA"
        datetime data_hora_saida
        int vagas_totais
        int vagas_ocupadas
        decimal valor_contribuicao "Ex: 8.00"
        text observacoes "Ex: Não aceito malas grandes"
        enum status "DISPONIVEL | LOTADA | EM_ANDAMENTO | CONCLUIDA | CANCELADA"
    }

    RESERVA {
        uuid id PK
        uuid carona_id FK
        uuid passageiro_id FK
        uuid desembarque_id FK "Ponto específico de parada do passageiro"
        int tempo_estimado_min "ETA personalizado pela rota API"
        enum status "CONFIRMADA | FILA_ESPERA | CANCELADA"
        boolean pago "Confirmação do PIX"
        timestamp created_at
    }

    MENSAGEM {
        uuid id PK
        uuid carona_id FK "Sala de Chat exclusiva da carona"
        uuid remetente_id FK
        text conteudo "Mensagem em tempo real (Socket.IO)"
        timestamp created_at
    }

    DENUNCIA {
        uuid id PK
        uuid denunciante_id FK
        uuid denunciado_id FK
        uuid carona_id FK
        enum categoria "ASSEDIO | FALTA_PAGAMENTO | DIRECAO_PERIGOSA | OUTRO"
        text descricao
        string evidencia_url "Upload de print/foto"
        enum status "PENDENTE | EM_ANALISE | PROCEDENTE | IMPROCEDENTE"
    }

    AVALIACAO {
        uuid id PK
        uuid carona_id FK
        uuid avaliador_id FK
        uuid avaliado_id FK
        int nota "1 a 5 estrelas"
        text comentario
    }
```

---

## 🚦 2. Fluxograma das Jornadas Visuais

```mermaid
flowchart TD
    subgraph Motorista ["🚗 Jornada do Motorista"]
        M1["Abre o AppCar"] --> M2["Oferece Carona (Smart Default: CT)"]
        M2 --> M3["API Plota Rota (Polyline) no Mapa"]
        M3 --> M4["Carona Publicada no Feed"]
        M4 --> M5["Passageiros Reservam + Entram no Chat"]
        M5 --> M6["Motorista Confirma PIX & Realiza Viagem"]
    end

    subgraph Passageiro ["🚶 Jornada do Passageiro"]
        P1["Abre o AppCar"] --> P2["Filtra Destino (ex: Rio Design Barra)"]
        P2 --> P3{"Algoritmo Espacial: Ponto < 500m da Polilinha?"}
        P3 -- Sim --> P4["Exibe Carona + Mapa da Rota + ETA Personalizado"]
        P3 -- Não --> P5["Descarta Carona Incompatível"]
        P4 --> P6["Reserva Vaga com 1 Clique"]
        P6 --> P7["Acessa Chat + Paga via PIX Copia e Cola"]
    end
```

---

## 📋 3. User Stories Em Formato de Cards

### 🚗 Módulo Motorista

> [!TIP]
> **US01 - Cadastro de Perfil e Veículo com Centro Habitual**  
> **Quem:** Motorista da UFRJ  
> **O que:** Cadastra CPF único, e-mail institucional, WhatsApp, chave PIX, seu Centro Habitual no Fundão (ex: CT, CCMN) e dados do veículo (placa, modelo, cor).  
> **Para que:** Ter conta validada e preenchimento rápido de ofertas de carona.

> [!NOTE]
> **US02 - Publicação de Carona com Rota em Mapa Interativo**  
> **Quem:** Motorista  
> **O que:** Seleciona origem/destino final. O app gera a **Polyline** no mapa interativo e disponibiliza as vagas.  
> **Para que:** Permitir o matching espacial exato com passageiros no caminho.

> [!IMPORTANT]
> **US03 - Gestão Automática de Vagas e Fila de Espera**  
> **Quem:** Motorista  
> **O que:** Quando atinge o limite de vagas, a carona muda para `LOTADA`. Se alguém cancela, o próximo da fila entra automaticamente.  
> **Para que:** Zero gerenciamento manual de vagas e zero prejuízo financeiro.

---

### 🚶 Módulo Passageiro

> [!TIP]
> **US05 - Autenticação Institucional & Unicidade por CPF**  
> **Quem:** Estudante / Servidor UFRJ  
> **O que:** Cadastro obrigatoriamente autenticado por CPF único e e-mail `@...ufrj.br`.  
> **Para que:** Garantir ambiente 100% verificado e impedir contas fakes.

> [!NOTE]
> **US06 - Busca por Matching Espacial (Ponto-até-Polilinha)**  
> **Quem:** Passageiro  
> **O que:** Pesquisa seu ponto de desembarque (ex: *Rio Design Barra*, *Ipanema*, *Icaraí*). O backend calcula a distância da coordenada do ponto até a polilinha da carona.  
> **Para que:** Ver apenas caronas que realmente passam na sua porta, independente do bairro.

> [!IMPORTANT]
> **US07 - Rota no Mapa & ETA Personalizado**  
> **Quem:** Passageiro  
> **O que:** Vê no mapa a linha do trajeto e o tempo estimado exato em minutos até a sua parada.  
> **Para que:** Saber a duração exata da sua viagem antes de reservar.

---

### 💬 🛡️ Módulo Comunicação & Segurança

> [!NOTE]
> **US10 - Chat em Tempo Real por Carona (Socket.IO)**  
> **Quem:** Motorista e Passageiros da Viagem  
> **O que:** Sala de chat em grupo exclusiva da carona com entrega instantânea e avisos de digitação.  
> **Para que:** Alinhar pontos de embarque sem depender do WhatsApp/Telegram.

> [!CAUTION]
> **US11 - Sistema Rígido de Denúncias e Moderação**  
> **Quem:** Qualquer Usuário  
> **O que:** Form de denúncia por assédio, não-pagamento, agressão ou direção perigosa com anexo de provas.  
> **Para que:** Banimento definitivo do CPF do infrator (`is_banned = true`) impedindo novo cadastro.
