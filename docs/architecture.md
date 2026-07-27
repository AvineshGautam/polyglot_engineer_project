# System Architecture & Design

This document details the system design, domain models, and technical architecture of the **AI Customer Support Portal**.

---

## Clean Architecture Layers

We adopt a Clean Architecture pattern to separate concerns and ensure maintainability, testability, and portability of components.

```mermaid
graph TD
    UI[Frontend: React & TS] <--> Controller[Backend API: Django REST Framework]
    Controller <--> Domain[Domain Services: Ticket Analytics, AI Core]
    Domain <--> DB[Data Access: PostgreSQL / Django ORM]
    Domain <--> AIService[External: AWS Bedrock Client]
```

1.  **Presentation Layer**: React, TypeScript, and Vanilla CSS. Handles rendering UI elements, themes, and interactive chart visualizations.
2.  **Controller / Interface Adapters**: Django REST Framework Serializers, ViewSets, and API routing. Translates HTTP requests to internal application models.
3.  **Application / Domain Layer**: Core business logic. Ticket prioritization, analytics computing (Pandas), and prompt construction for AI model execution.
4.  **Infrastructure Layer**: Database connectors, system configuration, environment variable loaders, and AWS SDK (`boto3`) clients.

---

## Domain Entity Model (ERD)

The database schema manages user interactions, ticket lifecycles, and machine-learning metadata:

```mermaid
erDiagram
    AGENT {
        uuid id PK
        string email
        string name
        string role
    }
    TICKET {
        uuid id PK
        string title
        string description
        string status "OPEN, IN_PROGRESS, RESOLVED, CLOSED"
        string priority "LOW, MEDIUM, HIGH, URGENT"
        string category "BILLING, TECHNICAL, GENERAL, ACCOUNT"
        timestamp created_at
        uuid assigned_agent_id FK
    }
    MESSAGE {
        uuid id PK
        uuid ticket_id FK
        string sender "CUSTOMER, AGENT, SYSTEM"
        string content
        timestamp created_at
    }
    AI_SUGGESTION {
        uuid id PK
        uuid ticket_id FK
        string suggested_reply
        float confidence_score
        string classification_reason
        timestamp created_at
    }

    AGENT ||--o{ TICKET : "manages"
    TICKET ||--o{ MESSAGE : "contains"
    TICKET ||--o{ AI_SUGGESTION : "receives"
```

*   **Ticket**: The root customer support ticket. Tracks classification, resolution progress, priority, and assigned staff.
*   **Message**: Individual chat bubbles in the ticket's conversation thread.
*   **AISuggestion**: Real-time insights created by AWS Bedrock for every customer ticket (summarization, suggested drafts, classification confidence).

---

## AI Flow Pipeline

Every time a customer sends a message or a ticket is opened, the system processes it asynchronously or synchronously via this workflow:

```mermaid
sequenceDiagram
    participant Customer
    participant API as Django REST API
    participant DB as PostgreSQL
    participant AI as Bedrock Service
    participant Agent

    Customer->>API: Submit Ticket / Message
    API->>DB: Store Ticket & Message
    API->>AI: Trigger Ticket Enrichment
    Note over AI: 1. Categorize & Predict Priority<br/>2. Draft Response Draft
    AI-->>API: Returns JSON (Category, Priority, Suggestion)
    API->>DB: Store AI Suggestion & Update Ticket Metadata
    API-->>Agent: Push Update (Websocket/SSE or Poll)
```

---

## Mocking Bedrock locally

To enable offline, cost-free local development:
*   We use a dual-mode client configuration.
*   In **Mock Mode** (`AWS_BEDROCK_MOCK_MODE=True`), our Bedrock client uses a deterministic fallback generator that mimics Bedrock responses (classifying billing questions as "Billing", technical keywords as "Technical", etc.) or returns structured templates.
*   In **Live Mode** (`AWS_BEDROCK_MOCK_MODE=False`), the client sends queries to Amazon Bedrock Claude endpoints.
