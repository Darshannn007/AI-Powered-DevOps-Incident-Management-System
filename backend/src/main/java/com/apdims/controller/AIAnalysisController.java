package com.apdims.controller;

import com.apdims.dto.AIDTOs.AIAnalysisResponse;
import com.apdims.service.GeminiAIService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/incidents")
@RequiredArgsConstructor
public class AIAnalysisController {

    private final GeminiAIService geminiAIService;

    @PostMapping("/{id}/ai-analyze")
    @PreAuthorize("hasAnyRole('ADMIN', 'ENGINEER')")
    public ResponseEntity<AIAnalysisResponse> triggerAIAnalysis(@PathVariable Long id) {
        AIAnalysisResponse response = geminiAIService.analyzeIncident(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/ai-analysis")
    @PreAuthorize("hasAnyRole('ADMIN', 'ENGINEER', 'VIEWER')")
    public ResponseEntity<AIAnalysisResponse> getLatestAIAnalysis(@PathVariable Long id) {
        AIAnalysisResponse response = geminiAIService.getLatestAnalysis(id);
        return ResponseEntity.ok(response);
    }
}
