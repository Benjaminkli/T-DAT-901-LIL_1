#!/bin/bash
set -e

VERSION=$1
POM_XML="cryptoviz-backend/pom.xml"

if [ -z "$VERSION" ]; then
  echo "Usage: $0 <version>"
  exit 1
fi

echo "Bumping pom.xml version to $VERSION"

# Update version in pom.xml (first occurrence after <artifactId>cryptoviz-backend</artifactId>)
sed -i.bak "/<artifactId>cryptoviz-backend<\/artifactId>/,/<version>/ s|<version>.*</version>|<version>$VERSION</version>|" "$POM_XML"
rm -f "$POM_XML.bak"

echo "✅ Updated $POM_XML to version $VERSION"
