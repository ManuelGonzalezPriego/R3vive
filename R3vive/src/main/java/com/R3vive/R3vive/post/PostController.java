package com.R3vive.R3vive.post;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/api/v1/posts")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService){
        this.postService=postService;
    }

    @GetMapping("/{id}")
    public PostModel getPostById(@PathVariable Long id){
        return postService.getPostById(id);
    }
    @GetMapping("/title/{title}")
    public ResponseEntity<PostModel> getPostByTitle(@PathVariable String title){
        PostModel postModel = postService.getPostByTitle(title);
        return ResponseEntity.ok(postModel);
    }
    @PostMapping
    public ResponseEntity<PostModel> createPost(@RequestBody PostModel postModel){
        PostModel newPost = postService.createPost(postModel);
        URI location = URI.create("/api/v1/posts" + newPost.getId());
        return ResponseEntity.created(location).body(newPost);
    }

}
