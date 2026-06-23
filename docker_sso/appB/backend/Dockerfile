# ============================================================
# Dockerfile - Backend Spring Boot (appB) — multi-stage
# Stage 1 : build Maven
# Stage 2 : image runtime légère
# ============================================================

# --- Stage 1 : Build Maven ---
FROM maven:3.9.6-eclipse-temurin-17 AS builder

WORKDIR /app

# Copie du pom.xml en premier pour profiter du cache des dépendances
COPY pom.xml .
RUN mvn dependency:go-offline -q

# Copie du code source et build
COPY src ./src
RUN mvn package -DskipTests -q

# --- Stage 2 : Runtime ---
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Copie du jar buildé depuis le stage 1
COPY --from=builder /app/target/*.jar app.jar

EXPOSE 8081

ENTRYPOINT ["java", "-jar", "app.jar"]
