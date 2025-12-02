package com.R3vive.R3vive.post;

import org.springframework.stereotype.Service;

@Service
public class PostService {
    private final PostRepository postRepository;

    public PostService(PostRepository postRepository){
        this.postRepository=postRepository;
    }

    public PostModel getPostById(Long id){
        return postRepository.findById(id).orElseThrow(() -> new RuntimeException("Post not Found"));
    }

    public PostModel getPostByTitle(String title){
        return postRepository.findByTitle(title).orElseThrow(() -> new RuntimeException("Post not Found"));
    }

    public PostModel createPost(PostModel postModel){
        return postRepository.save(postModel);
    }

}
