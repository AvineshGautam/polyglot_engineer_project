# AI Customer Support Portal

A production-grade, full-stack AI-powered Customer Support Portal. This repository showcases Clean Architecture, automated AI ticket classification, suggested responses using AWS Bedrock, data analytics with Pandas, containerization, and local cloud infrastructure emulation via LocalStack.

---

## Technical Stack
*   **Backend**: Python, Django, Django REST Framework, Pandas (Data Analytics), Boto3 (AWS SDK)
*   **Frontend**: React, TypeScript, Vite, Vanilla CSS
*   **Database**: PostgreSQL
*   **Infrastructure & Local Mocking**: Docker & Docker Compose, LocalStack (S3, Bedrock mocking)
*   **CI/CD**: GitHub Actions

---

## Directory Layout
```text
polyglot_engineer_project/
├── .github/workflows/         # CI/CD pipelines
├── backend/                   # Django REST Framework backend
├── frontend/                  # React & TypeScript client app
├── infrastructure/            # Cloud Infrastructure as Code (Terraform)
├── scripts/                   # Local setup tools & seeding tasks
├── docs/                      # Technical specification sheets
├── docker-compose.yml         # Container Orchestration
├── .gitignore                 # Version control exclusions
├── .env.example               # Config blueprint
└── README.md                  # Entry point document
```

---

## Local Development Quickstart

### Prerequisites
Make sure you have the following installed on your machine:
*   [Docker Desktop](https://www.docker.com/products/docker-desktop/)
*   [PowerShell 7+](https://github.com/PowerShell/PowerShell) (for windows setup script)
*   Python 3.11+ (if running without Docker)

### Step 1: Clone and Set Up Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

### Step 2: Spin Up Infrastructure
Run the PowerShell setup script to initialize environment configurations, start Docker containers (`db` and `localstack`), and verify database health:
```powershell
cd scripts
.\setup_local_env.ps1
```

Or, spin them up manually with Docker Compose:
```bash
docker compose up -d db localstack
```

### Step 3: Run the Backend & Frontend (Refer to respective Module readmes)
*   Backend service runs on: `http://localhost:8000`
*   Frontend client runs on: `http://localhost:3000`

---

## Environment Configuration
Refer to [.env.example](file:///.env.example) for the detailed configuration template.
*   **`AWS_BEDROCK_MOCK_MODE`**: Set to `True` to use local mock algorithms for prompt predictions instead of consuming real AWS credits.
