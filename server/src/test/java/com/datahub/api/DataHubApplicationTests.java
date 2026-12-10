package com.datahub.api;

import com.datahub.api.dto.PostRequest;
import com.datahub.api.dto.PostResponse;
import com.datahub.api.exception.InvalidFileException;
import com.datahub.api.service.CloudinaryService;
import com.datahub.api.service.PostService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.data.mongodb.uri=mongodb://localhost:27017/datahub_test",
        "spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.mongo.MongoAutoConfiguration,org.springframework.boot.autoconfigure.data.mongo.MongoDataAutoConfiguration"
})
@AutoConfigureMockMvc
class DataHubApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PostService postService;

    @MockBean
    private com.datahub.api.repository.PostRepository postRepository;

    @MockBean
    private com.datahub.api.repository.UserRepository userRepository;

    @MockBean
    private CloudinaryService cloudinaryService;

    @Test
    void getPostsReturnsList() throws Exception {
        when(postService.getAllPosts()).thenReturn(List.of(
                PostResponse.builder()
                        .id("64f000000000000000000001")
                        .title("Spring Boot Integration")
                        .content("Connecting React SPA to Spring Data MongoDB.")
                        .author("Vinayak Sharma")
                        .createdAt(Instant.now())
                        .build()
        ));

        mockMvc.perform(get("/api/posts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Spring Boot Integration"));
    }

    @Test
    void createPostValidationFailureReturns400() throws Exception {
        MockMultipartFile titlePart = new MockMultipartFile("title", "", MediaType.TEXT_PLAIN_VALUE, "Hi".getBytes());
        MockMultipartFile contentPart = new MockMultipartFile("content", "", MediaType.TEXT_PLAIN_VALUE, "Body content".getBytes());

        mockMvc.perform(multipart("/api/posts")
                        .file(titlePart)
                        .file(contentPart))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void createPostInvalidThumbnailReturns400() throws Exception {
        when(postService.createPost(any(PostRequest.class), any()))
                .thenThrow(new InvalidFileException("Only JPG, PNG, and WEBP image thumbnails are allowed."));

        MockMultipartFile titlePart = new MockMultipartFile("title", "", MediaType.TEXT_PLAIN_VALUE, "Valid Title".getBytes());
        MockMultipartFile contentPart = new MockMultipartFile("content", "", MediaType.TEXT_PLAIN_VALUE, "Valid post content body".getBytes());
        MockMultipartFile badFile = new MockMultipartFile("thumbnail", "test.txt", MediaType.TEXT_PLAIN_VALUE, "hello".getBytes());

        mockMvc.perform(multipart("/api/posts")
                        .file(titlePart)
                        .file(contentPart)
                        .file(badFile))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }
}
