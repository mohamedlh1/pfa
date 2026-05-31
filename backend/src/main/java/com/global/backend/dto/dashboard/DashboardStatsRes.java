package com.global.backend.dto.dashboard;

import com.global.backend.dto.articles.ArticleTable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsRes {
    private long totalProduits;
    private long articlesEnStock;
    private long articlesEnRupture;
    private long totalCategories;
    private long totalClients;
    private long totalFournisseurs;
    private long totalUsers;
    private long totalReceptions;
    private long totalVentes;
    private BigDecimal chiffreAffaires;
    private List<DashboardVenteRes> recentVentes;
    private List<ArticleTable> lowStockArticles;
}
