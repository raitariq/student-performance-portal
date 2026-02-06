package com.tariq.student_performance_api;

import org.springframework.web.bind.annotation.*;

import java.util.Map;
@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api")
public class PredictionController {

    private final PredictionService service;

    public PredictionController(PredictionService service) {
        this.service = service;
    }

    @GetMapping("/ml-health")
    public String mlHealth() {
        return service.mlHealth();
    }

    @PostMapping(value = "/predict", consumes = "application/json", produces = "application/json")
    public String predict(@RequestBody Map<String, Object> payload) {
        return service.predict(payload);
    }
}
