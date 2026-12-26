FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src ./src
COPY resources ./resources
COPY web-tests ./web-tests
RUN mvn -B package -DskipTests
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --uid 10001 rpg && chown rpg /app
COPY --from=build /app/target/rpg-game-4.1.0.jar full.jar
# Start faster on a small server: unpack the jar and record its classes once, at build time (a throwaway local database).
RUN java -Djarmode=tools -jar full.jar extract --destination run --application-filename app.jar \
 && rm full.jar \
 && java -XX:ArchiveClassesAtExit=app.jsa -Dspring.context.exit=onRefresh -jar run/app.jar \
 && rm -rf data
USER rpg
ENV BIND_ADDRESS=0.0.0.0
EXPOSE 8080
ENTRYPOINT ["java","-XX:MaxRAMPercentage=65","-XX:+UseSerialGC","-XX:TieredStopAtLevel=1","-XX:SharedArchiveFile=app.jsa","-jar","run/app.jar"]
