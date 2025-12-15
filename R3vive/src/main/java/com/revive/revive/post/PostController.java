package com.revive.revive.post;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/post")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService){
        this.postService = postService;
    }

    @GetMapping
    public List<PostContextDTO> getPosts(){
        return postService.getAllPosts();
    }

    @GetMapping("/{id}")
    public PostContextDTO getPostById(@PathVariable Long id){
        return postService.getPostById(id);
    }

    @GetMapping("/title/{title}")
    public PostContextDTO getPostByTitle(@PathVariable String title){
        return postService.getPostByTitle(title);
    }

    @PostMapping
    public ResponseEntity<PostContextDTO> createPost(@RequestBody PostDTO dto){
        return ResponseEntity.ok(postService.createPost(dto));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<PostContextDTO> updatePost(@PathVariable Long id, @RequestBody PostDTO dto){
        return ResponseEntity.ok(postService.updatePost(id, dto));
    }

    @DeleteMapping("/{id}")
    public void deletePost(@PathVariable Long id){
        postService.deletePost(id);
    }
}
