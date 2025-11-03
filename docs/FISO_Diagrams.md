# FISO System Diagrams (Mermaid Format)

This file contains all FISO architecture and process flow diagrams in Mermaid format. These can be rendered in Markdown viewers, GitHub, or converted to images for the LaTeX report.

## 1. Real-Time Data Pipeline Architecture

```mermaid
graph TD
    A[AWS Billing API] --> D[Parallel API Collectors]
    B[Azure Cost Management] --> D
    C[GCP Billing API] --> D

    D -->|45-60s collection<br/>99.7% success| E[Data Normalization]
    E -->|5-10s processing<br/>Unified schema| F[Quality Scoring]

    F -->|3-5s validation| G{Quality Score}
    G -->|Completeness: 98.5%<br/>Consistency: 96.2%<br/>Freshness: 95.8%<br/>Accuracy: 96.7%| H[96.8% Overall Score]

    H --> I[Redis Cache]
    I -->|6-min TTL<br/>87.3% hit rate<br/>2.1ms latency| J[WebSocket Streaming]

    J -->|<50ms push<br/>1000+ connections| K[Dashboard Clients]

    style D fill:#e1f5ff
    style F fill:#fff4e6
    style I fill:#e8f5e9
    style J fill:#f3e5f5
```

## 2. ML Forecasting Architecture

```mermaid
graph LR
    A[Historical Cost Data<br/>30 days] --> B[Feature Engineering]
    B -->|Daily seasonality<br/>Weekly patterns<br/>Monthly trends| C[Prophet Model Training]

    C -->|2.3s training<br/>Hourly retraining| D[24-Hour Forecast]
    D -->|8-12ms prediction<br/>95% confidence intervals| E[Forecast Validation]

    E -->|MAE: $152.30<br/>MAPE: 5.8%<br/>RMSE: $189.45<br/>R²: 0.942| F[94.2% Accuracy]

    F --> G[Dashboard Visualization]
    G --> H[Budget Alerts]

    style C fill:#e3f2fd
    style D fill:#fff9c4
    style F fill:#c8e6c9
```

## 3. Anomaly Detection Pipeline

```mermaid
graph TD
    A[Real-Time Cost Stream] -->|2-minute intervals| B[Feature Extraction]
    B -->|Cost, usage, time, service| C[Isolation Forest Model]

    C -->|15-25ms per record<br/>7-day training window| D{Anomaly Score}

    D -->|Score < 0.6| E[Normal - Pass Through]
    D -->|Score ≥ 0.6| F[Severity Classification]

    F -->|10-20% deviation| G[Low Severity]
    F -->|20-50% deviation| H[Medium Severity]
    F -->|50-100% deviation| I[High Severity]
    F -->|>100% deviation| J[Critical Severity]

    G --> K[Dashboard Notification]
    H --> L[Email Alert]
    I --> M[Slack/Teams Alert]
    J --> N[Phone Call / Incident]

    K --> O[Alert Generation<br/><2min detection]
    L --> O
    M --> O
    N --> O

    style C fill:#e1bee7
    style F fill:#ffccbc
    style J fill:#ef5350
```

## 4. NLP Query Processing Pipeline

```mermaid
graph TD
    A["User Query:<br/>'Show me AWS Lambda costs for October'"] --> B[Intent Recognition]

    B -->|45ms processing<br/>Pattern matching<br/>Keyword analysis| C{Intent Type}

    C -->|88.7% accuracy| D[COST_QUERY Intent]

    D --> E[Entity Extraction]
    E -->|38ms processing<br/>Regex patterns<br/>NER| F[Extracted Entities]

    F -->|Provider: AWS<br/>Service: Lambda<br/>Period: October| G[SQL Query Generation]

    G -->|Template-based<br/>SQLAlchemy ORM<br/>Injection-safe| H[Database Execution]

    H -->|52ms avg latency<br/>Indexed query<br/>Cache-first| I[Results Formatting]

    I -->|10ms processing<br/>JSON serialization<br/>Chart preparation| J[User Response]

    J -->|Total: $1,245.67<br/>Trend: ↑12.3%<br/>Chart data| K[145ms Total Time<br/>94.3% Success Rate]

    style B fill:#e3f2fd
    style E fill:#fff3e0
    style H fill:#e8f5e9
    style K fill:#c8e6c9
```

## 5. System Scalability Visualization

```mermaid
graph LR
    subgraph "10 Users"
        A1[Response: 142ms]
        A2[Memory: 11.9 GB]
        A3[CPU: 75.1%]
        A4[Throughput: 2.55 req/s]
    end

    subgraph "25 Users"
        B1[Response: 158ms]
        B2[Memory: 12.2 GB]
        B3[CPU: 74.5%]
        B4[Throughput: 2.62 req/s]
    end

    subgraph "50 Users"
        C1[Response: 176ms]
        C2[Memory: 12.7 GB]
        C3[CPU: 77.6%]
        C4[Throughput: 2.35 req/s]
    end

    subgraph "100 Users"
        D1[Response: 195ms]
        D2[Memory: 12.9 GB]
        D3[CPU: 75.9%]
        D4[Throughput: 2.30 req/s]
    end

    A1 --> B1 --> C1 --> D1
    A2 --> B2 --> C2 --> D2
    A3 --> B3 --> C3 --> D3
    A4 --> B4 --> C4 --> D4

    D1 -.->|+37% increase| E[Near-Linear Scaling]
    D2 -.->|+7.6% increase| E
    D3 -.->|Stable| E
    D4 -.->|Consistent| E

    style E fill:#c8e6c9
```

## 6. Complete System Architecture

```mermaid
graph TB
    subgraph "Cloud Providers"
        A1[AWS Cost Explorer]
        A2[Azure Cost Management]
        A3[GCP Billing API]
    end

    subgraph "Data Pipeline Layer"
        B1[Parallel API Collectors]
        B2[Data Normalization]
        B3[Quality Scoring - 96.8%]
    end

    subgraph "AI Engines Layer"
        C1[ML Forecasting<br/>Prophet - 94.2%]
        C2[Anomaly Detection<br/>Isolation Forest - 88.4%]
        C3[NLP Query Engine<br/>80-85% accuracy]
    end

    subgraph "Backend Services Layer"
        D1[FastAPI REST API<br/>30+ endpoints<br/><200ms latency]
        D2[Socket.IO WebSocket<br/>1000+ connections<br/><50ms push]
    end

    subgraph "Data Layer"
        E1[PostgreSQL Database<br/>SQLAlchemy ORM<br/>45-74ms queries]
        E2[Redis Cache<br/>6-min TTL<br/>87.3% hit rate]
    end

    subgraph "Frontend Layer"
        F1[React 18 + TypeScript]
        F2[Material-UI Dashboard]
        F3[Real-time Charts]
        F4[NLP Search Interface]
    end

    A1 --> B1
    A2 --> B1
    A3 --> B1

    B1 --> B2 --> B3

    B3 --> C1
    B3 --> C2
    B3 --> C3

    C1 --> D1
    C2 --> D1
    C3 --> D1

    D1 --> E1
    D1 --> E2
    D1 --> D2

    E1 --> D1
    E2 --> D1

    D1 --> F1
    D2 --> F1

    F1 --> F2 --> F3
    F2 --> F4

    style B3 fill:#fff4e6
    style C1 fill:#e3f2fd
    style C2 fill:#f3e5f5
    style C3 fill:#e8f5e9
    style D1 fill:#fff9c4
    style E2 fill:#ffccbc
```

## 7. WebSocket Real-Time Communication

```mermaid
sequenceDiagram
    participant Client as Dashboard Client
    participant WS as WebSocket Server
    participant Pipeline as Data Pipeline
    participant ML as ML Engines

    Client->>WS: Connect (85-120ms)
    WS-->>Client: Connection Established

    Note over WS,Client: Heartbeat every 25s (120-200 bytes, <15ms)

    loop Every 2 minutes
        Pipeline->>WS: New Cost Data (1200-2500 bytes)
        WS->>Client: Push Update (<50ms)
        Client-->>WS: Acknowledge
    end

    ML->>WS: Anomaly Detected! (450-800 bytes)
    WS->>Client: Alert Push (<30ms)
    Client-->>WS: Acknowledge

    loop Every 5 minutes
        ML->>WS: Forecast Update (3500-5200 bytes)
        WS->>Client: Push Update (<75ms)
        Client-->>WS: Acknowledge
    end

    Note over Client,WS: Connection Drop
    Client->>WS: Auto-reconnect (1.5-3s)
    WS-->>Client: Reconnected Successfully
```

## 8. API Request Flow

```mermaid
sequenceDiagram
    participant User as User/Client
    participant API as FastAPI Server
    participant Cache as Redis Cache
    participant DB as PostgreSQL DB
    participant ML as ML Engines

    User->>API: GET /api/costs?provider=AWS
    API->>API: JWT Authentication (5ms)
    API->>API: Rate Limit Check (2ms)

    API->>Cache: Check Cache

    alt Cache Hit (87.3%)
        Cache-->>API: Return Cached Data (2.1ms)
        API-->>User: Response (142ms total)
    else Cache Miss (12.7%)
        API->>DB: Query Database
        DB-->>API: Return Data (52ms)
        API->>Cache: Store in Cache (3.4ms)
        API-->>User: Response (158ms total)
    end

    User->>API: POST /api/forecast
    API->>ML: Generate Forecast
    ML-->>API: Prophet Prediction (8-12ms)
    API-->>User: Forecast Response (178ms total)
```

## 9. Data Quality Scoring Process

```mermaid
graph TD
    A[Raw Cost Data] --> B{Completeness Check}
    B -->|All fields present?| C[98.5% Score]
    B -->|Missing fields| C1[Lower Score]

    A --> D{Consistency Check}
    D -->|Valid types & ranges?| E[96.2% Score]
    D -->|Invalid data| E1[Lower Score]

    A --> F{Freshness Check}
    F -->|Within 5 minutes?| G[95.8% Score]
    F -->|Stale data| G1[Lower Score]

    A --> H{Accuracy Check}
    H -->|Matches patterns?| I[96.7% Score]
    H -->|Anomalous| I1[Lower Score]

    C --> J[Weighted Average]
    C1 --> J
    E --> J
    E1 --> J
    G --> J
    G1 --> J
    I --> J
    I1 --> J

    J -->|0.3×C + 0.3×E + 0.2×F + 0.2×I| K[96.8% Overall Quality Score]

    K -->|Score ≥ 95%| L[Accept Data]
    K -->|Score < 95%| M[Alert & Investigate]

    style K fill:#c8e6c9
    style M fill:#ffccbc
```

## 10. Deployment Architecture

```mermaid
graph TB
    subgraph "GitHub Repository"
        A[Source Code]
        B[GitHub Actions CI/CD]
    end

    subgraph "Docker Registry"
        C[Backend Image]
        D[Frontend Image]
    end

    subgraph "Kubernetes Cluster"
        subgraph "Frontend Pods"
            E1[React App Pod 1]
            E2[React App Pod 2]
            E3[React App Pod N]
        end

        subgraph "Backend Pods"
            F1[FastAPI Pod 1]
            F2[FastAPI Pod 2]
            F3[FastAPI Pod N]
        end

        subgraph "WebSocket Pods"
            G1[Socket.IO Pod 1]
            G2[Socket.IO Pod 2]
        end

        H[Load Balancer]
        I[Ingress Controller]
    end

    subgraph "Data Services"
        J[PostgreSQL Database]
        K[Redis Cache]
    end

    A --> B
    B -->|Build & Push| C
    B -->|Build & Push| D

    C --> F1
    C --> F2
    C --> F3

    D --> E1
    D --> E2
    D --> E3

    I --> H
    H --> E1
    H --> E2
    H --> E3

    E1 --> G1
    E2 --> G2

    F1 --> J
    F2 --> J
    F3 --> J

    F1 --> K
    F2 --> K
    F3 --> K

    style B fill:#e3f2fd
    style H fill:#fff4e6
    style J fill:#c8e6c9
    style K fill:#ffccbc
```

---

## How to Use These Diagrams

### Option 1: Render in GitHub/Markdown

- View this file on GitHub or any Markdown viewer that supports Mermaid
- The diagrams will render automatically

### Option 2: Convert to Images for LaTeX

1. Use Mermaid CLI: `mmdc -i FISO_Diagrams.md -o diagrams/`
2. Use online tools: https://mermaid.live/
3. Use VS Code extension: "Markdown Preview Mermaid Support"
4. Include generated images in LaTeX with `\includegraphics{}`

### Option 3: Use in Presentations

- Export as SVG for high-quality scaling
- Export as PNG for compatibility
- Embed directly in Markdown-based presentation tools

---

**Note**: The ASCII diagrams in the LaTeX report provide similar information in a format that works natively in PDFs without requiring image conversions.
