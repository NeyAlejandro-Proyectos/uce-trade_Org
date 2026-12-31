#!/usr/bin/env bash
# UT-180: applies the agreed security threshold to an OWASP ZAP JSON report.
# The build fails on high-risk alerts; medium, low and informational alerts are only reported.
set -euo pipefail

REPORT="${1:?Usage: check-zap-report.sh <zap-report.json>}"

if ! jq -e '(.site // []) | length > 0' "$REPORT" > /dev/null; then
  echo "::error::The ZAP report is missing or empty, so the scan did not reach the API."
  exit 1
fi

count() {
  jq --arg risk "$1" '[.site[].alerts[]? | select(.riskcode == $risk)] | length' "$REPORT"
}

HIGH=$(count 3)
SUMMARY="OWASP ZAP alert types: high=$HIGH medium=$(count 2) low=$(count 1) informational=$(count 0)"
echo "$SUMMARY"
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  echo "$SUMMARY" >> "$GITHUB_STEP_SUMMARY"
fi

if [ "$HIGH" -gt 0 ]; then
  jq -r '.site[].alerts[]? | select(.riskcode == "3") | "- \(.alert) (\(.count) instances)"' "$REPORT"
  echo "::error::OWASP ZAP found high-risk alerts. Download the owasp-zap-report artifact for details."
  exit 1
fi
