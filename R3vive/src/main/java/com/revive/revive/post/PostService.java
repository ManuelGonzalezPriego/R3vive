package com.revive.revive.post;

import com.revive.revive.mapper.MapperPost;
import com.revive.revive.outfit.Outfit;
import com.revive.revive.outfit.OutfitRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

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

    public List<PostContextDTO> getAllPosts(){
        return postRepository.findAll().stream()
                .map(mapperPost::toDTO)
                .collect(Collectors.toList());
    }

    public PostContextDTO getPostById(Long id){
        return postRepository.findById(id)
                .map(mapperPost::toDTO)
                .orElseThrow(() -> new RuntimeException("Post not Found"));
    }

    public PostContextDTO getPostByTitle(String title){
        return postRepository.findPostByTitle(title)
                .map(mapperPost::toDTO)
                .orElseThrow(() -> new RuntimeException("Post not Found"));
    }

    public PostContextDTO createPost(PostDTO dto){
        Post post = mapperPost.toEntity(dto);

        Outfit outfit = outfitRepository.findById(dto.getOutfitId())
                .orElseThrow(() -> new RuntimeException("Outfit not Found"));

        post.setOutfit(outfit);

        return mapperPost.toDTO(postRepository.save(post));
    }

    public PostContextDTO updatePost(Long id, PostDTO dto){
        Post post = postRepository.findById(id).orElseThrow(() -> new RuntimeException("Post not Found"));

        post.setTitle(dto.getTitle());
        post.setDescription(dto.getDescription());
        post.setDate(dto.getDate());
        post.setLikes(dto.getLikes());

        Outfit outfit = outfitRepository.findById(dto.getOutfitId())
                .orElseThrow(() -> new RuntimeException("Outfit not Found"));

        post.setOutfit(outfit);

        return mapperPost.toDTO(postRepository.save(post));
    }

    public void deletePost(Long id){
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Post not Found"));

        Outfit outfit = post.getOutfit();

        if (outfit != null) {
            post.setOutfit(null);
            postRepository.save(post);
        }

        postRepository.delete(post);
    }

}
