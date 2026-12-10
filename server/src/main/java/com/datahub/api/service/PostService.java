package com.datahub.api.service;

import com.datahub.api.dto.CloudinaryUploadResult;
import com.datahub.api.dto.PostRequest;
import com.datahub.api.dto.PostResponse;
import com.datahub.api.dto.PostUpdateRequest;
import com.datahub.api.dto.UserResponse;
import com.datahub.api.exception.ResourceNotFoundException;
import com.datahub.api.model.Post;
import com.datahub.api.model.User;
import com.datahub.api.repository.PostRepository;
import com.datahub.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final UserService userService;
    private final CloudinaryService cloudinaryService;

    public List<PostResponse> getAllPosts() {
        List<Post> posts = postRepository.findAllByOrderByCreatedAtDesc();
        return mapWithAuthors(posts);
    }

    public List<PostResponse> getRecentPosts() {
        List<Post> posts = postRepository.findTop3ByOrderByCreatedAtDesc();
        return mapWithAuthors(posts);
    }

    public PostResponse getPostById(String id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found with id: " + id));
        User authorUser = resolveAuthorUser(post.getAuthorId());
        return toResponse(post, authorUser);
    }

    public PostResponse createPost(PostRequest request, MultipartFile thumbnail) {
        String resolvedAuthorName = normalize(request.getAuthor());
        String resolvedAuthorId = normalize(request.getAuthorId());
        User linkedUser = null;

        if (resolvedAuthorId != null) {
            linkedUser = userRepository.findById(resolvedAuthorId)
                    .orElseThrow(() -> new ResourceNotFoundException("Author account not found with id: " + resolvedAuthorId));
            if (resolvedAuthorName == null) {
                resolvedAuthorName = linkedUser.getName();
            }
        } else if (resolvedAuthorName == null) {
            resolvedAuthorName = "Anonymous";
        }

        String thumbnailUrl = null;
        String thumbnailPublicId = null;
        if (thumbnail != null && !thumbnail.isEmpty()) {
            CloudinaryUploadResult uploadResult = cloudinaryService.uploadThumbnail(thumbnail);
            thumbnailUrl = uploadResult.secureUrl();
            thumbnailPublicId = uploadResult.publicId();
        }

        Post post = Post.builder()
                .title(request.getTitle().trim())
                .content(request.getContent().trim())
                .author(resolvedAuthorName)
                .authorId(resolvedAuthorId)
                .thumbnailUrl(thumbnailUrl)
                .thumbnailPublicId(thumbnailPublicId)
                .createdAt(Instant.now())
                .build();

        Post saved = postRepository.save(post);
        return toResponse(saved, linkedUser);
    }

    public PostResponse updatePost(String id, PostUpdateRequest request) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found with id: " + id));

        post.setTitle(request.getTitle().trim());
        post.setContent(request.getContent().trim());

        Post updated = postRepository.save(post);
        User authorUser = resolveAuthorUser(updated.getAuthorId());
        return toResponse(updated, authorUser);
    }

    public void deletePost(String id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found with id: " + id));

        if (post.getThumbnailPublicId() != null && !post.getThumbnailPublicId().isBlank()) {
            cloudinaryService.deleteImage(post.getThumbnailPublicId());
        }

        postRepository.deleteById(id);
    }

    private List<PostResponse> mapWithAuthors(List<Post> posts) {
        Set<String> authorIds = posts.stream()
                .map(Post::getAuthorId)
                .filter(Objects::nonNull)
                .filter(id -> !id.isBlank())
                .collect(Collectors.toSet());

        Map<String, User> usersById = authorIds.isEmpty()
                ? Map.of()
                : userRepository.findAllById(authorIds).stream()
                        .collect(Collectors.toMap(User::getId, Function.identity()));

        return posts.stream()
                .map(post -> toResponse(post, post.getAuthorId() != null ? usersById.get(post.getAuthorId()) : null))
                .toList();
    }

    private User resolveAuthorUser(String authorId) {
        if (authorId == null || authorId.isBlank()) {
            return null;
        }
        return userRepository.findById(authorId).orElse(null);
    }

    private PostResponse toResponse(Post post, User authorUser) {
        UserResponse authorDetails = userService.toResponse(authorUser);
        String displayAuthor = normalize(post.getAuthor());
        if (displayAuthor == null && authorDetails != null) {
            displayAuthor = authorDetails.getName();
        }
        if (displayAuthor == null) {
            displayAuthor = "Anonymous";
        }

        return PostResponse.builder()
                .id(post.getId())
                .title(post.getTitle())
                .content(post.getContent())
                .author(displayAuthor)
                .authorId(post.getAuthorId())
                .authorDetails(authorDetails)
                .thumbnailUrl(post.getThumbnailUrl())
                .thumbnailPublicId(post.getThumbnailPublicId())
                .createdAt(post.getCreatedAt())
                .build();
    }

    private String normalize(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
