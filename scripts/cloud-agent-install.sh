#!/usr/bin/env bash
# Installs this repo's npm dependencies for a cloud agent.
# Safe to run again. Does not read or write secrets.
#
# If a cloud run behaves differently from a machine you trust, check this
# script and the cloud environment's MCP settings before changing app code.
# The dashboard copy of the environment can differ from .cursor/environment.json
# until someone saves it or points the environment at that file.

set -euo pipefail

npm ci
