package com.orange.stage.model;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ServiceRequest(
        @NotBlank(message = "customerName is required")
        @Size(max = 80, message = "customerName must not exceed 80 characters")
        String customerName,

        @NotBlank(message = "serviceName is required")
        @Size(max = 60, message = "serviceName must not exceed 60 characters")
        String serviceName,

        @NotBlank(message = "contactEmail is required")
        @Email(message = "contactEmail must be a valid email address")
        String contactEmail,

        @NotBlank(message = "description is required")
        @Size(max = 250, message = "description must not exceed 250 characters")
        String description
) {
}
