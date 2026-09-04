package com.orange.stage.service;

import com.orange.stage.exception.ResourceNotFoundException;
import com.orange.stage.model.ApplicationInfo;
import com.orange.stage.model.HealthStatus;
import com.orange.stage.model.Offer;
import com.orange.stage.model.ServiceRequest;
import com.orange.stage.model.ServiceRequestResponse;
import com.orange.stage.model.TelecomService;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.stereotype.Service;

@Service
public class PortalService {

    private final AtomicLong requestSequence = new AtomicLong(1000);

    public ApplicationInfo getApplicationInfo() {
        return new ApplicationInfo(
                "Orange Tunisie",
                "Orange Tunisia Service Portal",
                "UP",
                "1.0.0"
        );
    }

    public HealthStatus getHealthStatus() {
        return new HealthStatus("UP");
    }

    public List<TelecomService> getServices() {
        return List.of(
                new TelecomService(1L, "Mobile", "Mobile connectivity services for everyday communication", "Available"),
                new TelecomService(2L, "Internet", "Reliable internet access for homes, teams and connected work", "Available"),
                new TelecomService(3L, "4G/5G", "Fast mobile data connectivity for modern digital usage", "Available")
        );
    }

    public TelecomService getServiceById(Long id) {
        return getServices()
                .stream()
                .filter(service -> service.id().equals(id))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Service with id " + id + " was not found"));
    }

    public List<Offer> getOffers() {
        return List.of(
                new Offer("Mobile Starter", "Simple mobile package for everyday communication", "Active"),
                new Offer("Home Internet", "Basic home internet package for families", "Active"),
                new Offer("4G/5G Connect", "Mobile data package for high-speed connectivity", "Active")
        );
    }

    public ServiceRequestResponse createServiceRequest(ServiceRequest request) {
        return new ServiceRequestResponse(
                requestSequence.incrementAndGet(),
                request.customerName(),
                request.serviceName(),
                request.contactEmail(),
                request.description(),
                "CREATED"
        );
    }
}
