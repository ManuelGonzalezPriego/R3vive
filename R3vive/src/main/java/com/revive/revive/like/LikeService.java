package com.revive.revive.like;

import com.revive.revive.mapper.MapperLike;
import com.revive.revive.post.Post;
import com.revive.revive.post.PostRepository;
import com.revive.revive.user.User;
import com.revive.revive.user.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LikeService {

    private final LikeRepository likeRepository;
    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final MapperLike mapperLike;

    public LikeService(LikeRepository likeRepository, UserRepository userRepository, PostRepository postRepository, MapperLike mapperLike) {
        this.likeRepository = likeRepository;
        this.userRepository = userRepository;
        this.postRepository = postRepository;
        this.mapperLike = mapperLike;
    }

    public LikeDTO toggleLike(Long userId, Long postId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        Like like = likeRepository.findByUserIdAndPostId(userId, postId)
                .map(existingLike -> {
                    existingLike.setLiked(!existingLike.isLiked());
                    return likeRepository.save(existingLike);
                })
                .orElseGet(() -> {
                    Like newLike = new Like();
                    newLike.setUser(user);
                    newLike.setPost(post);
                    newLike.setLiked(true);
                    return likeRepository.save(newLike);
                });

        return mapperLike.toDto(like);
    }


    public long getLikesCount(Long postId) {
        return likeRepository.countByPostId(postId);
    }

    public LikeDTO getUserLikeStatus(Long userId, Long postId) {

        Like like = likeRepository.findByUserIdAndPostId(userId, postId)
                .orElse(null);

        if (like == null) {
            LikeDTO dto = new LikeDTO();
            dto.setUserId(userId);
            dto.setPostId(postId);
            dto.setLiked(false);
            return dto;
        }

        return mapperLike.toDto(like);
    }

    public List<LikeDTO> getLikesByPost(Long postId) {
        return likeRepository.findAllByPostId(postId)
                .stream()
                .map(mapperLike::toDto)
                .toList();
    }

    public List<LikeDTO> getLikesByUser(Long userId) {
        return likeRepository.findAllByUserId(userId)
                .stream()
                .map(mapperLike::toDto)
                .toList();
    }




}
