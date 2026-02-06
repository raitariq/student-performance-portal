package com.tariq.student_performance_api;

import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@Service
public class PredictionService {

    private final WebClient mlWebClient;

    public PredictionService(WebClient mlWebClient) {
        this.mlWebClient = mlWebClient;
    }

    public String mlHealth() {
        return mlWebClient.get()
                .uri("/health")
                .retrieve()
                .bodyToMono(String.class)
                .block();
    }

    public String predict(Map<String, Object> payload) {
        return mlWebClient.post()
                .uri("/predict")
                .bodyValue(payload)
                .retrieve()
                .bodyToMono(String.class)
                .block();
    }
}
