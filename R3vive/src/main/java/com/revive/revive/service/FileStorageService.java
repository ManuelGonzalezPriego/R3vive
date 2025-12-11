package com.revive.revive.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import jakarta.annotation.PostConstruct;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

@Service
public class FileStorageService {

    // Carpeta donde se guardarán las fotos (raíz del proyecto)
    private final Path rootLocation = Paths.get("uploads");

    @PostConstruct
    public void init() {
        try {
            Files.createDirectories(rootLocation);
        } catch (IOException e) {
            throw new RuntimeException("No se pudo crear carpeta uploads", e);
        }
    }

    public String store(MultipartFile file) {
        try {
            if (file.isEmpty()) {
                throw new RuntimeException("Archivo vacío");
            }
            // Generar nombre único: "uuid_nombreoriginal.jpg"
            String filename = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();

            // Copiar archivo
            Files.copy(file.getInputStream(), this.rootLocation.resolve(filename), StandardCopyOption.REPLACE_EXISTING);

            // Retornar la URL relativa (String)
            return "/uploads/" + filename;
        } catch (IOException e) {
            throw new RuntimeException("Fallo al guardar archivo", e);
        }
    }

    public void delete(String fileUrl) {
        try {
            String filename = fileUrl.replace("/uploads/", "");

            // 'uploads' en la raíz del proyecto (donde se ejecuta Spring Boot)
            Path uploadPath = Paths.get("uploads");

            // 3. Resolver el Path completo (uploads/nombre_archivo.jpg)
            Path filePath = uploadPath.resolve(filename).normalize();

            // 4. Verificación de seguridad y existencia
            if (Files.exists(filePath) && Files.isRegularFile(filePath)) {
                Files.delete(filePath);
                System.out.println("Archivo eliminado del disco: " + filename);
            } else {
                System.err.println("Advertencia: No se encontró el archivo a borrar o no es válido: " + filename);
            }
        } catch (IOException ex) {
            throw new RuntimeException("Error al intentar eliminar el archivo: " + fileUrl, ex);
        }
    }
}