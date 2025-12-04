package com.revive.revive.type;

import com.revive.revive.role.Role;
import com.revive.revive.user.User;
import com.revive.revive.user.UserDTO;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class TypeService {
    private final TypeRepository repository;

    public TypeService(TypeRepository repository) {
        this.repository = repository;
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
}
