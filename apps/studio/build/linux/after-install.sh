#!/bin/bash
set -e

# electron-builder expands dollar-brace macros in this file before packaging.
# Only sanitizedProductName and executable are safe brace macros here.

PRODUCT_PATH="/opt/${sanitizedProductName}"

if [ -f "$PRODUCT_PATH/${executable}" ]; then
  ln -sf "$PRODUCT_PATH/${executable}" /usr/bin/${executable} || true
fi

if [ -f "$PRODUCT_PATH/chrome-sandbox" ]; then
  if ! { [[ -L /proc/self/ns/user ]] && unshare --user true; }; then
    chmod 4755 "$PRODUCT_PATH/chrome-sandbox" || true
  else
    chmod 0755 "$PRODUCT_PATH/chrome-sandbox" || true
  fi
  chown root:root "$PRODUCT_PATH/chrome-sandbox" || true
fi

if [ -f "$PRODUCT_PATH/resources/apparmor-profile" ] && command -v apparmor_parser >/dev/null 2>&1 && [ -d /sys/kernel/security/apparmor ]; then
  cp "$PRODUCT_PATH/resources/apparmor-profile" /etc/apparmor.d/onlook-linux
  apparmor_parser -r /etc/apparmor.d/onlook-linux || true
fi

exit 0
