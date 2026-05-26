package com.global.backend.services;

import com.global.backend.dto.IdMessageResponse;
import com.global.backend.dto.receptions.ReceptionArticleDTO;
import com.global.backend.dto.receptions.ReceptionReq;
import com.global.backend.dto.receptions.ReceptionRes;
import com.global.backend.dto.receptions.ReceptionTable;
import com.global.backend.entitys.Article;
import com.global.backend.entitys.Reception;
import com.global.backend.entitys.ReceptionArticle;
import com.global.backend.entitys.User;
import com.global.backend.repositorys.ArticleRepo;
import com.global.backend.repositorys.ReceptionArticleRepo;
import com.global.backend.repositorys.ReceptionRepo;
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
public class ReceptionService {
    private final ReceptionRepo receptionRepo;
    private final ArticleRepo articleRepo;
    private final FournisseurService fournisseurService;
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

    private BigDecimal computePrixTtc(BigDecimal prixHt, BigDecimal tva, BigDecimal remise) {
        BigDecimal ht = nvl(prixHt);
        BigDecimal tvaVal = nvl(tva);
        BigDecimal remiseVal = nvl(remise);
        return ht.multiply(BigDecimal.ONE.add(tvaVal.divide(BigDecimal.valueOf(100))))
                .multiply(BigDecimal.ONE.subtract(ht.multiply(remiseVal.divide(BigDecimal.valueOf(100)))));
    }

    private ReceptionArticle reqArticleToEntity(ReceptionArticleDTO dto, Reception reception) {
        ReceptionArticle receptionArticle = new ReceptionArticle();
        receptionArticle.setReception(reception);
        receptionArticle.setArticle(articleService.findById(dto.getArticleId()));
        receptionArticle.setQte(dto.getQte());
        receptionArticle.setPrix_ht(nvl(dto.getPrix_ht()));
        receptionArticle.setTva(nvl(dto.getTva()));
        receptionArticle.setRemise(nvl(dto.getRemise()));
        receptionArticle.setMarge(nvl(dto.getMarge()));
        return receptionArticle;
    }

    private Reception reqToEntity(ReceptionReq req) {
        Reception reception = new Reception();
        reception.setNumero_facture(req.getNumero_facture());
        reception.setFournisseur(fournisseurService.findById(req.getFournisseurId()));
        reception.setUser(getCurrentUser());
        reception.setDate(req.getDate() != null ? req.getDate() : LocalDate.now());
        reception.setUpd_date(LocalDate.now());
        reception.setStatus(true);

        List<ReceptionArticle> lines = new ArrayList<>();
        if (req.getReceptionArticles() != null) {
            for (ReceptionArticleDTO dto : req.getReceptionArticles()) {
                lines.add(reqArticleToEntity(dto, reception));
            }
        }
        reception.setReceptionArticles(lines);
        return reception;
    }


    private ReceptionTable entityToTable(Reception reception) {
        ReceptionTable table = new ReceptionTable();
        table.setId(reception.getId());
        table.setNumero_facture(reception.getNumero_facture());
        table.setDate(reception.getDate());
        table.setUpd_date(reception.getUpd_date());
        table.setUser(reception.getUser() != null ? reception.getUser().getUsername() : null);
        table.setFournisseur(reception.getFournisseur() != null ? reception.getFournisseur().getNom_so() : null);
        return table;
    }

    private ReceptionArticleDTO lineToDto(ReceptionArticle line) {
        ReceptionArticleDTO dto = new ReceptionArticleDTO();
        dto.setReceptionId(line.getReception() != null ? line.getReception().getId() : 0);
        dto.setArticleId(line.getArticle() != null ? line.getArticle().getId() : 0);
        dto.setPrix_ht(line.getPrix_ht());
        dto.setQte(line.getQte());
        dto.setTva(line.getTva());
        dto.setRemise(line.getRemise());
        dto.setMarge(line.getMarge());
        return dto;
    }

    private ReceptionRes entityToRes(Reception reception) {
        ReceptionRes res = new ReceptionRes();
        res.setId(reception.getId());
        res.setNumero_facture(reception.getNumero_facture());
        res.setDate(reception.getDate());
        res.setUpd_date(reception.getUpd_date());
        res.setUserId(reception.getUser() != null ? reception.getUser().getUsername() : null);
        res.setFournisseurId(reception.getFournisseur() != null ? String.valueOf(reception.getFournisseur().getId()) : null);
        List<ReceptionArticleDTO> lines = new ArrayList<>();
        if (reception.getReceptionArticles() != null) {
            for (ReceptionArticle line : reception.getReceptionArticles()) {
                lines.add(lineToDto(line));
            }
        }
        res.setReceptionArticles(lines);
        return res;
    }

    public Reception findEntityById(int id) {
        return receptionRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Reception n'existe pas"));
    }

    @Transactional
    public IdMessageResponse save(ReceptionReq req) {
            Reception reception = new Reception();

            if (req.getReceptionArticles() == null || req.getReceptionArticles().isEmpty()) {
                throw new RuntimeException("List des articles est vide !!");
            }

            // ----------------------------- valeur traiter avec server ------------------------------

            reception.setUser(getCurrentUser());
            reception.setUpd_date(LocalDate.now());
            reception.setDate(LocalDate.now());

            // ----------------------------- valeur traiter avec client ------------------------------
            reception.setFournisseur(fournisseurService.findById(req.getFournisseurId()));
            reception.setNumero_facture(req.getNumero_facture());


            List<ReceptionArticle> bonReceptionArticles = new ArrayList<>();

            for (ReceptionArticleDTO article : req.getReceptionArticles()) {
                ReceptionArticle receptionArticle = reqArticleToEntity(article,reception);
                bonReceptionArticles.add(receptionArticle);
                //----------------------------Update Article--------------------------------------------------
                articleService.updateArticle_reception(article.getArticleId(), receptionArticle);
                articleService.update_stock(article.getArticleId(),article.getQte(),true);
            }
            reception.setReceptionArticles(bonReceptionArticles);

            return IdMessageResponse.builder()
                    .id(receptionRepo.save(reception).getId())
                    .message("Bon de reception ajouter avec success")
                    .build();
        }


    public Page<ReceptionTable> findAll(String search, LocalDate dateDebut, LocalDate dateFin, int fournisseurId, Pageable pageable) {
        return receptionRepo.findAllFiltered(search, fournisseurId, dateDebut, dateFin, pageable)
                .map(this::entityToTable);
    }

    public ReceptionRes findById(int id) {
        return entityToRes(findEntityById(id));
    }

    public ReceptionReq findByIdUpd(int id) {
        Reception reception = findEntityById(id);
        ReceptionReq req = new ReceptionReq();
        req.setFournisseurId(reception.getFournisseur() != null ? reception.getFournisseur().getId() : 0);
        req.setNumero_facture(reception.getNumero_facture());
        req.setDate(reception.getDate());
        req.setUpd_date(reception.getUpd_date());

        List<ReceptionArticleDTO> lines = new ArrayList<>();
        if (reception.getReceptionArticles() != null) {
            for (ReceptionArticle line : reception.getReceptionArticles()) {
                lines.add(lineToDto(line));
            }
        }
        req.setReceptionArticles(lines);
        return req;
    }

    @Transactional
    public IdMessageResponse update(int id, ReceptionReq req) {
        Reception reception_upd = findEntityById(id);

        if (req.getReceptionArticles() == null || req.getReceptionArticles().isEmpty()) {
            throw new RuntimeException("List des articles est vide !!");
        }

        // ----------------------------- valeur traiter avec server ------------------------------
        reception_upd.setUpd_date(LocalDate.now());

        // ----------------------------- valeur traiter avec client ------------------------------
        reception_upd.setFournisseur(fournisseurService.findById(req.getFournisseurId()));
        reception_upd.setNumero_facture(req.getNumero_facture());

        for (ReceptionArticle article : reception_upd.getReceptionArticles()) {
            article.setReception(null);
            articleService.update_stock(article.getArticle().getId(),article.getQte(),false);
        }
        reception_upd.getReceptionArticles().clear();

        List<ReceptionArticle> bonReceptionArticles = new ArrayList<>();

        for (ReceptionArticleDTO article : req.getReceptionArticles()) {
            ReceptionArticle receptionArticle = reqArticleToEntity(article,reception_upd);
            bonReceptionArticles.add(receptionArticle);
            //----------------------------Update Article--------------------------------------------------
            articleService.updateArticle_reception(article.getArticleId(), receptionArticle);
            articleService.update_stock(article.getArticleId(),article.getQte(),true);
        }

        reception_upd.getReceptionArticles().addAll(bonReceptionArticles);

        return IdMessageResponse.builder()
                .id(receptionRepo.save(reception_upd).getId())
                .message("Bon de reception modifier avec success")
                .build();
    }

    @Transactional
    public String delete(int id){
        Reception bn = findEntityById(id);
        for(ReceptionArticle article : bn.getReceptionArticles()) {
            articleService.update_stock(article.getArticle().getId(),article.getQte(),true);
        }
        bn.setStatus(false);
        receptionRepo.save(bn);
        return "Bon de reception supprimer avec succes";
    }
}
