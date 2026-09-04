package com.orange.stage.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.orange.stage.exception.ResourceNotFoundException;
import com.orange.stage.model.ServiceRequest;
import org.junit.jupiter.api.Test;

class PortalServiceTest {

    private final PortalService portalService = new PortalService();

    @Test
    void shouldFindServiceById() {
        assertThat(portalService.getServiceById(1L).name()).isEqualTo("Mobile");
    }

    @Test
    void shouldThrowWhenServiceDoesNotExist() {
        assertThatThrownBy(() -> portalService.getServiceById(404L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Service with id 404 was not found");
    }

    @Test
    void shouldCreateServiceRequestWithCreatedStatus() {
        ServiceRequest request = new ServiceRequest(
                "Demo User",
                "Mobile",
                "demo.user@example.com",
                "Fictional request for a mobile service"
        );

        assertThat(portalService.createServiceRequest(request))
                .extracting("customerName", "serviceName", "status")
                .containsExactly("Demo User", "Mobile", "CREATED");
    }
}
