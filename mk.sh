#!/bin/sh
# builds index.html
cd "$(dirname "$0")" && python3 build.py "$@"
