package com.apdims.controller;

import com.apdims.dto.AlertDTOs.AlertResponse;
import com.apdims.dto.AlertDTOs.IngestAlertRequest;
import com.apdims.dto.AlertDTOs.AlertmanagerWebhookPayload;
import com.apdims.service.AlertIngestionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/alerts")
@RequiredArgsConstructor
public class AlertController {

    private final AlertIngestionService alertIngestionService;

    // Webhook Endpoint to receive alerts (from Custom tools or direct API)
    @PostMapping("/webhook")
    @PreAuthorize("hasAnyRole('WEBHOOK', 'ADMIN', 'ENGINEER')")
    public ResponseEntity<AlertResponse> ingestAlert(@Valid @RequestBody IngestAlertRequest request) {
        AlertResponse response = alertIngestionService.ingestAlert(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // Native Prometheus Alertmanager Webhook Receiver
    @PostMapping("/webhook/alertmanager")
    @PreAuthorize("hasAnyRole('WEBHOOK', 'ADMIN', 'ENGINEER')")
    public ResponseEntity<List<AlertResponse>> ingestAlertmanagerWebhook(@RequestBody AlertmanagerWebhookPayload payload) {
        List<AlertResponse> responses = alertIngestionService.ingestAlertmanagerWebhook(payload);
        return new ResponseEntity<>(responses, HttpStatus.OK);
    }

    // View all alerts
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'ENGINEER', 'VIEWER')")
    public ResponseEntity<List<AlertResponse>> getAllAlerts() {
        return ResponseEntity.ok(alertIngestionService.getAllAlerts());
    }

    // View currently active/firing alerts
    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('ADMIN', 'ENGINEER', 'VIEWER')")
    public ResponseEntity<List<AlertResponse>> getActiveAlerts() {
        return ResponseEntity.ok(alertIngestionService.getActiveFiringAlerts());
    }
}