package com.datahub.api.dto;

import jakarta.validation.constraints.Email;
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
public class UserRequest {

    @NotBlank(message = "User name is required")
    @Size(min = 2, max = 80, message = "User name must be between 2 and 80 characters")
    private String name;

    @NotBlank(message = "User email is required")
    @Email(message = "Please provide a valid email address")
    private String email;
}
