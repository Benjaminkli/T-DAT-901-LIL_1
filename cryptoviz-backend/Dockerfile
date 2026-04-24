FROM maven:3.9.6-eclipse-temurin-21 AS build

WORKDIR /app

COPY ./cryptoviz-backend/pom.xml .
COPY ./cryptoviz-backend/settings.xml /root/.m2/settings.xml

RUN mvn dependency:go-offline -B

COPY ./cryptoviz-backend/src ./src

RUN mvn clean package -DskipTests -Dmaven.javadoc.skip=true

FROM eclipse-temurin:21-jre

RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

RUN groupadd -r spring || true && \
    useradd -r -g spring -s /bin/bash -m spring || useradd -r -s /bin/bash -m spring && \
    chown -R spring /app

COPY --from=build --chown=spring /app/target/*.jar app.jar

USER spring

EXPOSE 8080

# JVM optimizations:
# - UseContainerSupport: Use container memory limits
# - InitialRAMPercentage/MaxRAMPercentage: Percentage of container memory
# - +UseG1GC: G1 garbage collector (good for server apps)
# - MaxGCPauseMillis: Target max pause time for GC
# - +ExitOnOutOfMemoryError: Exit on OOM instead of hanging
ENTRYPOINT ["java", \
    "-XX:+UseContainerSupport", \
    "-XX:InitialRAMPercentage=50.0", \
    "-XX:MaxRAMPercentage=80.0", \
    "-XX:+UseG1GC", \
    "-XX:MaxGCPauseMillis=200", \
    "-XX:+ExitOnOutOfMemoryError", \
    "-Djava.security.egd=file:/dev/./urandom", \
    "-jar", "app.jar"]
