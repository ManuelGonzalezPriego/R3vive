package com.R3vive.R3vive.UserPackage;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {
    private final UserRepository repository;

    public UserService(UserRepository repository) {
        this.repository = repository;
    }

    public List<User> getAllUsers(){
        return this.repository.findAll();
    }

    public User getUserByName(String name){
        return this.repository.findByUserName(name);
    }

    public User

    public User postUser(){

    }
}
