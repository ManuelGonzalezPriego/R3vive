package com.revive.revive.like;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LikeRepository extends JpaRepository<Like, Long> {

    Optional<Like> findByUserIdAndPostId(Long userId, Long postId);

    long countByPostId(Long postId);
    List<Like> findAllByPostId(Long postId);

    List<Like> findAllByUserId(Long userId);

}
