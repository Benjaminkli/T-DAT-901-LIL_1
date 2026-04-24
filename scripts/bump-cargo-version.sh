#!/bin/bash
set -e

VERSION=$1
CARGO_TOML="scraper/Cargo.toml"

if [ -z "$VERSION" ]; then
  echo "Usage: $0 <version>"
  exit 1
fi

echo "Bumping Cargo.toml version to $VERSION"

# Update version in Cargo.toml
sed -i.bak "0,/^version = \".*\"$/s//version = \"$VERSION\"/" "$CARGO_TOML"
rm -f "$CARGO_TOML.bak"

echo "✅ Updated $CARGO_TOML to version $VERSION"
