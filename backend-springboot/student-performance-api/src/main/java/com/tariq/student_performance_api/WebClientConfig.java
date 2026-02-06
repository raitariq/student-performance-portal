package com.tariq.student_performance_api;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class WebClientConfig {

    @Bean
    public WebClient.Builder webClientBuilder() {
        return WebClient.builder();
    }

    @Bean
    public WebClient mlWebClient(WebClient.Builder builder) {
        return builder.baseUrl("http://127.0.0.1:8000").build();
    }
}
