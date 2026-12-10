package com.datahub.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PostRequest {

    @NotBlank(message = "Post title is required")
    @Size(min = 3, max = 120, message = "Post title must be between 3 and 120 characters")
    private String title;

    @NotBlank(message = "Post content is required")
    @Size(min = 5, max = 5000, message = "Post content must be between 5 and 5000 characters")
    private String content;

    @Size(max = 80, message = "Author name cannot exceed 80 characters")
    private String author;

    private String authorId;
}
