# 1. ETAPA DE CONSTRUCCIÓN (BUILD)

# Usamos Maven como imagen base para construir el proyecto
# Si ya tienes el JAR compilado, puedes omitir esta etapa.
FROM maven:4.0.0-jdk-21 AS build

# Establecer el directorio de trabajo DENTRO del contenedor de construcción
WORKDIR /app

# Copiar el archivo de configuración del proyecto (pom.xml) y las fuentes
COPY pom.xml .
COPY src ./src

# Compilar el proyecto. Esto descargará dependencias y generará el JAR.
RUN mvn clean package -DskipTests

# -------------------------------------------------------------------

# 2. ETAPA DE EJECUCIÓN (RUNTIME)
# Usamos una imagen base de OpenJDK para ejecutar la aplicación
FROM openjdk:21-jdk

# Establecer un argumento para el nombre del archivo JAR generado
ARG JAR_FILE=target/*.jar

# Copiar el archivo JAR generado desde la etapa de construcción
# (El JAR se copia a la raíz del directorio de trabajo del nuevo contenedor)
COPY --from=build /app/${JAR_FILE} app.jar

# Establecer el puerto por defecto de Spring Boot (8080)
EXPOSE 8080

# Comando para ejecutar la aplicación Spring Boot al arrancar el contenedor
ENTRYPOINT ["java", "-jar", "app.jar"]