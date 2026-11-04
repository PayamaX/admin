ARG PAX_ND_VER
ARG PAX_JDK_VER
FROM eclipse-temurin:${PAX_JDK_VER} AS java-runtime

FROM node:${PAX_ND_VER} AS build
COPY --from=java-runtime /opt/java/openjdk /opt/java/openjdk
ENV JAVA_HOME=/opt/java/openjdk
ENV PATH="${JAVA_HOME}/bin:${PATH}"

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run apiSdkProFileGen \
    && npm run apiSdkPubFileGen \
    && npm run build


# ---------- Runtime stage ----------
FROM nginx:alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh
EXPOSE 80
ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]