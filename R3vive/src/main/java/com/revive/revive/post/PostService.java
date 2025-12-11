package com.revive.revive.post;

import com.revive.revive.mapper.MapperPost;
import com.revive.revive.outfit.Outfit;
import com.revive.revive.outfit.OutfitRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PostService {

    private final PostRepository postRepository;
    private final MapperPost mapperPost;
    private final OutfitRepository outfitRepository;

    public PostService(PostRepository postRepository, MapperPost mapperPost, OutfitRepository outfitRepository) {
        this.postRepository = postRepository;
        this.mapperPost = mapperPost;
        this.outfitRepository = outfitRepository;
    }

    public List<Post> getAllPosts(){
        return postRepository.findAll();
    }

    public Post getPostById(Long id){
        return postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Post not Found"));
    }

    public Post getPostByTitle(String title){
        return postRepository.findPostByTitle(title)
                .orElseThrow(() -> new RuntimeException("Post not Found"));
    }

    public Post createPost(PostDTO dto){
        Post post = mapperPost.toEntity(dto);

        Outfit outfit = outfitRepository.findById(dto.getOutfitId())
                .orElseThrow(() -> new RuntimeException("Outfit not Found"));

        post.setOutfit(outfit);

        return postRepository.save(post);
    }

    public Post updatePost(Long id, PostDTO dto){
        Post post = getPostById(id);

        post.setTitle(dto.getTitle());
        post.setDescription(dto.getDescription());
        post.setDate(dto.getDate());
        post.setLikes(dto.getLikes());

        Outfit outfit = outfitRepository.findById(dto.getOutfitId())
                .orElseThrow(() -> new RuntimeException("Outfit not Found"));

        post.setOutfit(outfit);

        return postRepository.save(post);
    }

    public void deletePost(Long id){
        postRepository.delete(getPostById(id));
    }

}
