package com.global.backend.services;

import com.global.backend.dto.articles.ArticleTable;
import com.global.backend.dto.dashboard.DashboardStatsRes;
import com.global.backend.dto.dashboard.DashboardVenteRes;
import com.global.backend.entitys.Article;
import com.global.backend.entitys.Vente;
import com.global.backend.repositorys.ArticleRepo;
import com.global.backend.repositorys.CategorieRepo;
import com.global.backend.repositorys.ClientRepo;
import com.global.backend.repositorys.FournisseurRepo;
import com.global.backend.repositorys.ReceptionRepo;
import com.global.backend.repositorys.VenteArticleRepo;
import com.global.backend.repositorys.UserRepo;
import com.global.backend.repositorys.VenteRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final ArticleRepo articleRepo;
    private final CategorieRepo categorieRepo;
    private final ClientRepo clientRepo;
    private final FournisseurRepo fournisseurRepo;
    private final UserRepo userRepo;
    private final ReceptionRepo receptionRepo;
    private final VenteRepo venteRepo;
    private final VenteArticleRepo venteArticleRepo;

    private BigDecimal nvl(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private ArticleTable articleToTable(Article article) {
        return ArticleTable.builder()
                .id(article.getId())
                .designation(article.getDesignation())
                .prix_ht(article.getPrix_ht())
                .tva(article.getTva())
                .marge(article.getMarge())
                .remise(article.getRemise())
                .prix_ttc(article.getPrix_ttc())
                .qte(article.getQte())
                .categorie(article.getCategorie() != null ? article.getCategorie().getLabel() : null)
                .status(article.getStatus())
                .build();
    }

    private DashboardVenteRes venteToDto(Vente vente) {
        BigDecimal totalTtc = BigDecimal.ZERO;
        int lignes = 0;

        if (vente.getVenteArticles() != null) {
            lignes = vente.getVenteArticles().size();
            for (var line : vente.getVenteArticles()) {
                totalTtc = totalTtc.add(nvl(line.getTotal_ttc()));
            }
        }

        return DashboardVenteRes.builder()
                .id(vente.getId())
                .client(vente.getClient() != null ? vente.getClient().getNom_prenom() : null)
                .user(vente.getUser() != null ? vente.getUser().getUsername() : null)
                .date(vente.getDate())
                .total_ttc(totalTtc)
                .lignes(lignes)
                .build();
    }

    @Transactional(readOnly = true)
    public DashboardStatsRes getStats() {
        List<Vente> recentSales = venteRepo
                .findAllFiltered(
                        null,
                        0,
                        null,
                        null,
                        PageRequest.of(0, 5, Sort.by(Sort.Order.desc("date"), Sort.Order.desc("id")))
                )
                .getContent();

        List<ArticleTable> lowStockArticles = articleRepo
                .findAllArticles(
                        null,
                        false,
                        0,
                        PageRequest.of(0, 6, Sort.by(Sort.Order.asc("qte"), Sort.Order.asc("designation")))
                )
                .getContent()
                .stream()
                .map(this::articleToTable)
                .toList();

        List<DashboardVenteRes> recentVentes = new ArrayList<>();
        for (Vente vente : recentSales) {
            DashboardVenteRes dto = venteToDto(vente);
            recentVentes.add(dto);
        }

        return DashboardStatsRes.builder()
                .totalProduits(articleRepo.countByStatusTrue())
                .articlesEnStock(articleRepo.countByStatusTrueAndQteGreaterThan(0))
                .articlesEnRupture(articleRepo.countByStatusTrueAndQteLessThanEqual(0))
                .totalCategories(categorieRepo.count())
                .totalClients(clientRepo.count())
                .totalFournisseurs(fournisseurRepo.count())
                .totalUsers(userRepo.countByStatusTrue())
                .totalReceptions(receptionRepo.countByStatusTrue())
                .totalVentes(venteRepo.countByStatusTrue())
                .chiffreAffaires(nvl(venteArticleRepo.sumTotalTtcByActiveVentes()))
                .recentVentes(recentVentes)
                .lowStockArticles(lowStockArticles)
                .build();
    }
}
