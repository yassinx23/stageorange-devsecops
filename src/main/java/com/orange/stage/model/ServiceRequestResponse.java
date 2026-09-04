package com.orange.stage.model;

public record ServiceRequestResponse(
        Long id,
        String customerName,
        String serviceName,
        String contactEmail,
        String description,
        String status
) {
}
