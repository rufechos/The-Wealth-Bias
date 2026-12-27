#!/usr/bin/env bash
# Instala las herramientas de sonido. Versión fijada para que los vídeos sean reproducibles.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 -m venv .venv
.venv/bin/pip install -q "earshot[measure] @ git+https://github.com/Leonxlnx/earshot@613c867" 
.venv/bin/earshot doctor
