package com.revive.revive.type;

import com.revive.revive.garment.Garment;
import com.revive.revive.garment.GarmentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.apache.tomcat.util.IntrospectionUtils.capitalize;

@Service
public class TypeService {
    private final TypeRepository repository;
    private final GarmentRepository garmentRepository;
    public TypeService(TypeRepository repository, GarmentRepository garmentRepository) {
        this.repository = repository;this.garmentRepository=garmentRepository;
    }

    public Type getTypeById(Long id){
        return this.repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Type not found"));
    }

    public List<Type> getAllTypes(){
        return this.repository.findAll();
    }

    public Type createType(String typeName){
        if (typeName == null || typeName.isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Type not found");
        }

        String lowerCaseRest = typeName.substring(1).toLowerCase();
        String firstCharUpper = typeName.substring(0, 1).toUpperCase();
        return this.repository.save(new Type(null,firstCharUpper + lowerCaseRest));
    }

    public void deleteType(Long typeId){
        this.repository.delete(this.repository.findById(typeId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Type not found")));
    }
    public Type createType(TypeDTO dto){
        Type type = new Type();
        type.setType(capitalize(dto.getType()));

        Garment garment = garmentRepository.findById(dto.getGarmentId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Garment not found"));

        type.setGarment(garment);
        return repository.save(type);
    }
}
