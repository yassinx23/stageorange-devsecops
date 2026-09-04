package com.orange.stage.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class PortalControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void shouldReturnApplicationInfo() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.company").value("Orange Tunisie"))
                .andExpect(jsonPath("$.application").value("Orange Tunisia Service Portal"))
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.version").value("1.0.0"));
    }

    @Test
    void shouldReturnHealthStatus() throws Exception {
        mockMvc.perform(get("/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void shouldReturnTelecomServices() throws Exception {
        mockMvc.perform(get("/api/services"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].name").value("Mobile"))
                .andExpect(jsonPath("$[0].description").value("Mobile connectivity services for everyday communication"))
                .andExpect(jsonPath("$[1].name").value("Internet"))
                .andExpect(jsonPath("$[2].name").value("4G/5G"));
    }

    @Test
    void shouldReturnServiceById() throws Exception {
        mockMvc.perform(get("/api/services/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.name").value("Internet"))
                .andExpect(jsonPath("$.status").value("Available"));
    }

    @Test
    void shouldReturnNotFoundForUnknownService() throws Exception {
        mockMvc.perform(get("/api/services/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Service with id 99 was not found"))
                .andExpect(jsonPath("$.path").value("/api/services/99"));
    }

    @Test
    void shouldReturnOffers() throws Exception {
        mockMvc.perform(get("/api/offers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].name").value("Mobile Starter"))
                .andExpect(jsonPath("$[1].name").value("Home Internet"))
                .andExpect(jsonPath("$[2].name").value("4G/5G Connect"));
    }

    @Test
    void shouldCreateServiceRequest() throws Exception {
        String requestBody = """
                {
                  "customerName": "Demo User",
                  "serviceName": "Internet",
                  "contactEmail": "demo.user@example.com",
                  "description": "Need information about a fictional internet service"
                }
                """;

        mockMvc.perform(post("/api/requests")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.customerName").value("Demo User"))
                .andExpect(jsonPath("$.serviceName").value("Internet"))
                .andExpect(jsonPath("$.contactEmail").value("demo.user@example.com"))
                .andExpect(jsonPath("$.status").value("CREATED"));
    }

    @Test
    void shouldReturnBadRequestForInvalidServiceRequest() throws Exception {
        String requestBody = """
                {
                  "customerName": "",
                  "serviceName": "",
                  "contactEmail": "not-an-email",
                  "description": ""
                }
                """;

        mockMvc.perform(post("/api/requests")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Invalid request body"))
                .andExpect(jsonPath("$.details").isArray())
                .andExpect(jsonPath("$.details", hasSize(4)));
    }

    @Test
    void shouldExposeActuatorHealth() throws Exception {
        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }
}
