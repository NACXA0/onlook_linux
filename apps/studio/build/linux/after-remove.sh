#!/bin/bash
set -e

rm -f /usr/bin/onlook-linux || true

if [ -f /etc/apparmor.d/onlook-linux ]; then
  rm -f /etc/apparmor.d/onlook-linux || true
  if command -v apparmor_parser >/dev/null 2>&1 && [ -d /sys/kernel/security/apparmor ]; then
    apparmor_parser -R /etc/apparmor.d/onlook-linux 2>/dev/null || true
  fi
fi

exit 0
