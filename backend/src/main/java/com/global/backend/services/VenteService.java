package com.global.backend.services;

import com.global.backend.dto.IdMessageResponse;
import com.global.backend.dto.ventes.VenteArticleDTO;
import com.global.backend.dto.ventes.VenteReq;
import com.global.backend.dto.ventes.VenteRes;
import com.global.backend.dto.ventes.VenteTable;
import com.global.backend.entitys.Article;
import com.global.backend.entitys.User;
import com.global.backend.entitys.Vente;
import com.global.backend.entitys.VenteArticle;
import com.global.backend.repositorys.VenteRepo;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VenteService {
    private final VenteRepo venteRepo;
    private final ClientService clientService;
    private final ArticleService articleService;
    private final UserService userService;

    private User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth != null ? auth.getName() : null;
        if (username == null) {
            throw new RuntimeException("Pas d'utilisateur connecte");
        }
        return userService.findByUsername(username);
    }

    private BigDecimal nvl(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private BigDecimal computeLineTotal(BigDecimal prixHt, BigDecimal tva, BigDecimal remise, int qte) {
        BigDecimal unitHt = nvl(prixHt);
        BigDecimal tvaValue = nvl(tva);
        BigDecimal remiseValue = nvl(remise);
        BigDecimal unitTtc = unitHt.multiply(BigDecimal.ONE.add(tvaValue.divide(BigDecimal.valueOf(100))));
        return unitTtc.multiply(BigDecimal.valueOf(qte)).subtract(remiseValue);
    }

    private void ensureEnoughStock(Article article, int qte) {
        if (qte <= 0) {
            throw new RuntimeException("La quantite doit etre superieure a 0");
        }
        if (article.getQte() < qte) {
            throw new RuntimeException("Stock insuffisant pour l'article id=" + article.getId());
        }
    }

    private VenteArticle reqArticleToEntity(VenteArticleDTO dto, Vente vente) {
        Article article = articleService.findById(dto.getArticleId());

        VenteArticle venteArticle = new VenteArticle();
        venteArticle.setVente(vente);
        venteArticle.setArticle(article);
        venteArticle.setQte(dto.getQte());
        venteArticle.setPrix_ht(dto.getPrix_ht() != null ? dto.getPrix_ht() : nvl(article.getPrix_ht()));
        venteArticle.setTva(dto.getTva() != null ? dto.getTva() : nvl(article.getTva()));
        venteArticle.setRemise(dto.getRemise() != null ? dto.getRemise() : nvl(article.getRemise()));
        venteArticle.setMarge(dto.getMarge() != null ? dto.getMarge() : nvl(article.getMarge()));
        venteArticle.setTotal_ttc(dto.getTotal_ttc() != null
                ? dto.getTotal_ttc()
                : computeLineTotal(venteArticle.getPrix_ht(), venteArticle.getTva(), venteArticle.getRemise(), venteArticle.getQte()));
        return venteArticle;
    }

    private VenteTable entityToTable(Vente vente) {
        VenteTable table = new VenteTable();
        table.setId(vente.getId());
        table.setDate(vente.getDate());
        table.setUpd_date(vente.getUpd_date());
        table.setUser(vente.getUser() != null ? vente.getUser().getUsername() : null);
        table.setClient(vente.getClient() != null ? vente.getClient().getNom_prenom() : null);
        return table;
    }

    private VenteArticleDTO lineToDto(VenteArticle line) {
        VenteArticleDTO dto = new VenteArticleDTO();
        dto.setVenteId(line.getVente() != null ? line.getVente().getId() : 0);
        dto.setArticleId(line.getArticle() != null ? line.getArticle().getId() : 0);
        dto.setPrix_ht(line.getPrix_ht());
        dto.setQte(line.getQte());
        dto.setTva(line.getTva());
        dto.setRemise(line.getRemise());
        dto.setMarge(line.getMarge());
        dto.setTotal_ttc(line.getTotal_ttc());
        return dto;
    }

    private VenteRes entityToRes(Vente vente) {
        VenteRes res = new VenteRes();
        res.setId(vente.getId());
        res.setDate(vente.getDate());
        res.setUpd_date(vente.getUpd_date());
        res.setUserId(vente.getUser() != null ? vente.getUser().getUsername() : null);
        res.setClientId(vente.getClient() != null ? String.valueOf(vente.getClient().getId()) : null);

        List<VenteArticleDTO> lines = new ArrayList<>();
        if (vente.getVenteArticles() != null) {
            for (VenteArticle line : vente.getVenteArticles()) {
                lines.add(lineToDto(line));
            }
        }
        res.setVenteArticles(lines);
        return res;
    }

    public Vente findEntityById(int id) {
        return venteRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Vente n'existe pas"));
    }

    @Transactional
    public IdMessageResponse save(VenteReq req) {
        if (req.getVenteArticles() == null || req.getVenteArticles().isEmpty()) {
            throw new RuntimeException("Liste des articles est vide");
        }

        Vente vente = new Vente();
        vente.setUser(getCurrentUser());
        vente.setClient(clientService.findById(req.getClientId()));
        vente.setDate(req.getDate() != null ? req.getDate() : LocalDate.now());
        vente.setUpd_date(LocalDate.now());
        vente.setStatus(true);

        List<VenteArticle> venteArticles = new ArrayList<>();
        for (VenteArticleDTO dto : req.getVenteArticles()) {
            VenteArticle venteArticle = reqArticleToEntity(dto, vente);
            ensureEnoughStock(venteArticle.getArticle(), venteArticle.getQte());
            venteArticles.add(venteArticle);
            articleService.update_stock(venteArticle.getArticle().getId(), venteArticle.getQte(), false);
        }

        vente.setVenteArticles(venteArticles);
        Vente saved = venteRepo.save(vente);

        return IdMessageResponse.builder()
                .id(saved.getId())
                .message("vente ajoutee avec succes")
                .build();
    }

    public Page<VenteTable> findAll(String search, LocalDate dateDebut, LocalDate dateFin, int clientId, Pageable pageable) {
        return venteRepo.findAllFiltered(search, clientId, dateDebut, dateFin, pageable)
                .map(this::entityToTable);
    }

    public VenteRes findById(int id) {
        return entityToRes(findEntityById(id));
    }

    public VenteReq findByIdUpd(int id) {
        Vente vente = findEntityById(id);
        VenteReq req = new VenteReq();
        req.setClientId(vente.getClient() != null ? vente.getClient().getId() : 0);
        req.setDate(vente.getDate());
        req.setUpd_date(vente.getUpd_date());

        List<VenteArticleDTO> lines = new ArrayList<>();
        if (vente.getVenteArticles() != null) {
            for (VenteArticle line : vente.getVenteArticles()) {
                lines.add(lineToDto(line));
            }
        }
        req.setVenteArticles(lines);
        return req;
    }

    @Transactional
    public IdMessageResponse update(int id, VenteReq req) {
        Vente existing = findEntityById(id);
        if (req.getVenteArticles() == null || req.getVenteArticles().isEmpty()) {
            throw new RuntimeException("Liste des articles est vide");
        }

        existing.setClient(clientService.findById(req.getClientId()));
        existing.setUpd_date(LocalDate.now());

        if (existing.getVenteArticles() != null) {
            for (VenteArticle line : existing.getVenteArticles()) {
                line.setVente(null);
                articleService.update_stock(line.getArticle().getId(), line.getQte(), true);
            }
            existing.getVenteArticles().clear();
        } else {
            existing.setVenteArticles(new ArrayList<>());
        }

        List<VenteArticle> newLines = new ArrayList<>();
        for (VenteArticleDTO dto : req.getVenteArticles()) {
            VenteArticle venteArticle = reqArticleToEntity(dto, existing);
            ensureEnoughStock(venteArticle.getArticle(), venteArticle.getQte());
            newLines.add(venteArticle);
            articleService.update_stock(venteArticle.getArticle().getId(), venteArticle.getQte(), false);
        }

        existing.getVenteArticles().addAll(newLines);
        Vente saved = venteRepo.save(existing);

        return IdMessageResponse.builder()
                .id(saved.getId())
                .message("vente modifiee avec succes")
                .build();
    }

    @Transactional
    public String delete(int id) {
        Vente vente = findEntityById(id);
        if (vente.getVenteArticles() != null) {
            for (VenteArticle line : vente.getVenteArticles()) {
                articleService.update_stock(line.getArticle().getId(), line.getQte(), true);
            }
        }
        vente.setStatus(false);
        venteRepo.save(vente);
        return "vente supprimee avec succes";
    }
}
