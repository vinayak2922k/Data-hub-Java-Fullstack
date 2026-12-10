package com.datahub.api.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class PostResponse {

    private String id;
    private String title;
    private String content;
    private String author;
    private String authorId;
    private UserResponse authorDetails;
    private String thumbnailUrl;
    private String thumbnailPublicId;
    private Instant createdAt;
}
