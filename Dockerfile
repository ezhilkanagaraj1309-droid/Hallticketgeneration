
# Stage 1: Build React frontend
FROM node:22-alpine AS frontend-build

WORKDIR /frontend

COPY frontend/package*.json ./
RUN npm install

COPY frontend/ ./
RUN npm run build


# Stage 2: Build Spring Boot backend
FROM maven:3.9.9-eclipse-temurin-21 AS backend-build

WORKDIR /app

COPY backend/pom.xml ./pom.xml
COPY backend/src ./src

# Copy React production files into Spring Boot
COPY --from=frontend-build /frontend/dist ./src/main/resources/static

# Build Spring Boot JAR
RUN mvn clean package -DskipTests


# Stage 3: Run application
FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=backend-build /app/target/*.jar app.jar

EXPOSE 10000

ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT:-10000} -jar app.jar"]
