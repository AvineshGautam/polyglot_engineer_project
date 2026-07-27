FROM python:3.12-slim

# Avoid writing .pyc files
ENV PYTHONDONTWRITEBYTECODE=1
# Force stdin, stdout, and stderr to be totally unbuffered
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Install system-level dependencies for database adapters
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies
COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

# Copy all project resources
COPY . /app/

# Expose the API endpoint port
EXPOSE 8000

# Execute server command
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
