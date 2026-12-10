#!/usr/bin/env bash
set -uo pipefail
URL="${1:?usage: verify.sh https://your.domain}"
CURL=(curl -s -o /dev/null -w '%{http_code}')
[ -n "${SITE_USER:-}" ] && CURL+=(-u "$SITE_USER:$SITE_PASS")

echo "== gate"
code=$("${CURL[@]}" "$URL")
[ "$code" = "401" ] && echo "  PASS gate active" || echo "  WARN no gate (got $code)"

echo "== headers"
curl -sI ${SITE_USER:+-u "$SITE_USER:$SITE_PASS"} "$URL" \
  | grep -iE 'content-security-policy|strict-transport-security|x-frame-options|referrer-policy|x-powered-by' \
  || echo "  FAIL no security headers"

echo "== config"
if curl -s ${SITE_USER:+-u "$SITE_USER:$SITE_PASS"} "$URL/config.js" | grep -q secret; then
  echo "  FAIL secret leaked"
else
  echo "  PASS no secret"
fi

echo "== health"
curl -s ${SITE_USER:+-u "$SITE_USER:$SITE_PASS"} "$URL/api/health"; echo

echo "== index noindex"
curl -s ${SITE_USER:+-u "$SITE_USER:$SITE_PASS"} "$URL" | grep -q 'name="robots"' \
  && echo "  PASS noindex" || echo "  WARN no robots meta"