package com.revive.revive.like;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/like")
public class LikeController {

    private final LikeService likeService;

    public LikeController(LikeService likeService) {
        this.likeService = likeService;
    }

    @PostMapping("/{userId}/{postId}")
    public ResponseEntity<LikeDTO> toggleLike(
            @PathVariable Long userId,
            @PathVariable Long postId) {

        LikeDTO dto = likeService.toggleLike(userId, postId);
        return ResponseEntity.ok(dto);
    }


    @GetMapping("/count/{postId}")
    public long countLikes(@PathVariable Long postId) {
        return likeService.getLikesCount(postId);
    }
    @GetMapping("/{userId}/{postId}")
    public ResponseEntity<LikeDTO> getUserLikeStatus(
            @PathVariable Long userId,
            @PathVariable Long postId) {

        return ResponseEntity.ok(likeService.getUserLikeStatus(userId, postId));
    }

    @GetMapping("/post/{postId}")
    public ResponseEntity<List<LikeDTO>> getLikesByPost(@PathVariable Long postId) {
        return ResponseEntity.ok(likeService.getLikesByPost(postId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<LikeDTO>> getLikesByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(likeService.getLikesByUser(userId));
    }


}
