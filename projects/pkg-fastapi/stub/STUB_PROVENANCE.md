# Stub provenance

This directory is a **vendored application fixture** (Python service layout for harness presets).

## Origin

- **Repository:** [cecilialee/boilerplate-fastapi-pytest-poetry-docker](https://github.com/cecilialee/boilerplate-fastapi-pytest-poetry-docker)
- **Commit (shallow `HEAD` at vendor time):** `db87e8207a436b86319b2a5b6866daee88672f60`
- **Local changes:** `packaging>=24.2` added under `[tool.poetry.group.dev.dependencies]` so `poetry run pytest` works with current Poetry on Python 3.12 (avoids `No module named 'packaging.licenses'`).

## Commands

- `python3 -m venv .venv && . .venv/bin/activate`
- `pip install poetry && poetry install`
- `poetry run pytest`
- Docker workflow from upstream `README.md` / `docker-compose.yml` remains available for full-stack runs.
