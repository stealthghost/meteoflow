FROM node:24-alpine AS frontend
WORKDIR /app
ENV NODE_ENV=production BACKEND_URL=http://backend:8080
COPY server.mjs ./
COPY public/ public/
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]

FROM maven:3.9-eclipse-temurin-17-alpine AS build
WORKDIR /build
COPY pom.xml ./
COPY src/ src/
RUN --mount=type=cache,target=/root/.m2/repository mvn -B -ntp package

FROM eclipse-temurin:17-jre-alpine AS backend
RUN adduser -D meteoflow
WORKDIR /app
COPY --from=build /build/target/meteoflow-*.jar app.jar
USER meteoflow
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
