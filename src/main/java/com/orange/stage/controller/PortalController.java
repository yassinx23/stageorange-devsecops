package com.orange.stage.controller;

import com.orange.stage.model.ApplicationInfo;
import com.orange.stage.model.HealthStatus;
import com.orange.stage.model.Offer;
import com.orange.stage.model.ServiceRequest;
import com.orange.stage.model.ServiceRequestResponse;
import com.orange.stage.model.TelecomService;
import com.orange.stage.service.PortalService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PortalController {

    private final PortalService portalService;

    public PortalController(PortalService portalService) {
        this.portalService = portalService;
    }

    @GetMapping("/")
    public ApplicationInfo getApplicationInfo() {
        return portalService.getApplicationInfo();
    }

    @GetMapping("/health")
    public HealthStatus getHealthStatus() {
        return portalService.getHealthStatus();
    }

    @GetMapping("/api/services")
    public List<TelecomService> getServices() {
        return portalService.getServices();
    }

    @GetMapping("/api/services/{id}")
    public TelecomService getServiceById(@PathVariable Long id) {
        return portalService.getServiceById(id);
    }

    @GetMapping("/api/offers")
    public List<Offer> getOffers() {
        return portalService.getOffers();
    }

    @PostMapping("/api/requests")
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceRequestResponse createServiceRequest(@Valid @RequestBody ServiceRequest request) {
        return portalService.createServiceRequest(request);
    }
}
