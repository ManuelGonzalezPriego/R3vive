package com.R3vive.R3vive.post;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PostRepository extends JpaRepository<PostModel,Long> {
    Optional<PostModel> findByTitle(String title);
}
