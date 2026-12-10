package com.datahub.api.controller;

import com.datahub.api.repository.PostRepository;
import com.datahub.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
@RequiredArgsConstructor
public class HealthController {

    private final PostRepository postRepository;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> health() {
        long totalPosts = postRepository.count();
        long totalUsers = userRepository.count();

        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "database", "connected",
                "totalPosts", totalPosts,
                "totalUsers", totalUsers,
                "timestamp", Instant.now().toString()
        ));
    }
}
