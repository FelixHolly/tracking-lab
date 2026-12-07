FROM maven:3.9-eclipse-temurin-21-alpine AS builder

WORKDIR /build

COPY apps/backend/pom.xml ./pom.xml
RUN mvn dependency:go-offline -B -q

COPY apps/backend/src ./src
RUN mvn package -DskipTests -B -q

FROM eclipse-temurin:21-jre-alpine

RUN addgroup -S app && adduser -S app -G app

WORKDIR /app

COPY --from=builder --chown=app:app /build/target/*.jar app.jar

USER app
EXPOSE 8080

ENV JAVA_OPTS="-XX:MaxRAMPercentage=60.0 -XX:+ExitOnOutOfMemoryError"

ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
