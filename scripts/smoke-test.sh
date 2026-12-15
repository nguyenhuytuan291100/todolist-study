#!/bin/bash

set -euo pipefail

cd "$(dirname "$0")"

VERSION="${1:?Version is required}"
BASE_URL="${2:?Base URL is required}"

CA_FILE="vm-root.crt"

test -s "$CA_FILE"

# Create temporary directory
TMP_DIR=$(mktemp -d)
trap 'rm -rf "$TMP_DIR"' EXIT

COOKIE_FILE="$TMP_DIR/cookies"

# Common HTTPS request function
request() {
    curl --fail --silent --show-error \
        --connect-timeout 3 \
        --max-time 10 \
        --cacert "$CA_FILE" "$@"
}

# 1. Check frontend and SPA fallback
echo "[1/5] Checking frontend..."

request "$BASE_URL/" \
    | grep 'id="root"' > /dev/null

request "$BASE_URL/dashboard" \
    | grep 'id="root"' > /dev/null

# 2. Check API health and version
echo "[2/5] Checking API version..."

request "$BASE_URL/api/health" \
    | jq -e --arg version "$VERSION" \
        '.status == "ok" and
         .message == ("Version " + $version)' \
        > /dev/null

# 3. Check database connection
echo "[3/5] Checking database..."

request "$BASE_URL/api/ready" \
    | jq -e '.database == "connected"' \
        > /dev/null

# 4. Create session and verify cookie
echo "[4/5] Creating session..."

request -X POST \
    -c "$COOKIE_FILE" \
    -D "$TMP_DIR/headers" \
    "$BASE_URL/api/session" \
    | jq -e '.counter == 1 and .secure == true' \
        > /dev/null

grep -Eiq '^set-cookie: lab\.sid=.*;[[:space:]]*Secure([;[:space:]]|$)' \
    "$TMP_DIR/headers"

grep -Eiq '^set-cookie: lab\.sid=.*;[[:space:]]*HttpOnly([;[:space:]]|$)' \
    "$TMP_DIR/headers"

# 5. Read session using saved cookie
echo "[5/5] Checking session..."

request -b "$COOKIE_FILE" \
    "$BASE_URL/api/session" \
    | jq -e '.counter == 1' \
        > /dev/null

echo "All smoke tests PASSED"
