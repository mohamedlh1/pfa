package com.global.backend.contollers;

import com.global.backend.dto.dashboard.DashboardStatsRes;
import com.global.backend.services.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public DashboardStatsRes stats() {
        return dashboardService.getStats();
    }
}
