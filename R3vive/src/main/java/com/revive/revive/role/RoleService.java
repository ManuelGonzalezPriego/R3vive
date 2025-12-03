package com.revive.revive.role;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class RoleService {
    private final RoleRepository repository;

    public RoleService(RoleRepository repository) {
        this.repository = repository;
    }

    public Optional<Role> getRollById(Long id){
        return this.repository.findById(id);
    }

    public List<Role> getAllRoles(){
        return this.repository.findAll();
    }
}
