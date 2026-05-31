package com.global.backend.services;

import com.global.backend.dto.articles.ArticleReq;
import com.global.backend.dto.articles.ArticleTable;
import com.global.backend.entitys.Article;
import com.global.backend.entitys.ReceptionArticle;
import com.global.backend.repositorys.ArticleRepo;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class ArticleService {
    private final ArticleRepo articleRepo;
    private final CategorieService categorieService;


    private ArticleTable entityToTable(Article article) {
        return ArticleTable.builder()
                .id(article.getId())
                .designation(article.getDesignation())
                .prix_ht(article.getPrix_ht())
                .tva(article.getTva())
                .marge(article.getMarge())
                .remise(article.getRemise())
                .prix_ttc(article.getPrix_ttc())
                .qte(article.getQte())
                .categorie(article.getCategorie().getLabel())
                .status(article.getStatus())
                .build();
    }

    private Article reqToEntity(ArticleReq articleReq) {
        if (articleReq.getPrix_ht() == null
                ||articleReq.getPrix_ht().equals(BigDecimal.ZERO)
                || articleReq.getMarge() == null
                ||articleReq.getMarge().equals(BigDecimal.ZERO)
                )
            new RuntimeException("le prix de vente,Qte et la marge obligatoires");
        Article article = new Article();
        article.setDesignation(articleReq.getDesignation());
        article.setPrix_ht(articleReq.getPrix_ht());
        article.setTva(articleReq.getTva());
        article.setMarge(articleReq.getMarge());
        article.setRemise(BigDecimal.ZERO);
        BigDecimal ttc;
        if (articleReq.getPrix_ttc() == null || articleReq.getPrix_ttc().equals(BigDecimal.ZERO)){
            ttc=articleReq.getPrix_ht().multiply(BigDecimal.ONE.add(articleReq.getTva().divide(BigDecimal.valueOf(100))));
        }else{
            ttc=articleReq.getPrix_ttc();
        }
        article.setPrix_ttc(ttc);
        article.setQte(0);
        article.setCategorie(categorieService.getById(articleReq.getCategorieId()));
        return article;
    }

    private ArticleReq entityToReq(Article article){
        ArticleReq articleReq=new ArticleReq();
        articleReq.setId(article.getId());
        articleReq.setDesignation(article.getDesignation());
        articleReq.setPrix_ht(article.getPrix_ht());
        articleReq.setTva(article.getTva());
        articleReq.setMarge(article.getMarge());
        articleReq.setPrix_ttc(article.getPrix_ttc());
        articleReq.setQte(article.getQte());
        articleReq.setCategorieId(article.getCategorie().getId());
        articleReq.setStatus(article.getStatus());
        return articleReq;
    }

    public String save(ArticleReq articleReq) {
        Article article = reqToEntity(articleReq);
        articleRepo.save(article);
        return "article ajouter avec succes";
    }

    public Page<ArticleTable> findAll(String search, String available, int categorieId ,Pageable pageable) {
        Boolean availableBool = available != null && available.equals("av");
        return articleRepo.findAllArticles(search,availableBool,categorieId,pageable)
                .map(this :: entityToTable);
    }

    public Article findById(int id) {
        return articleRepo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Article n'existe pas"));
    }

    public ArticleReq getArticleById(int id){
       return entityToReq(findById(id));
    }

    public String update(int id,ArticleReq req) {
        Article exist=findById(id);
        exist.setDesignation(req.getDesignation());
        exist.setPrix_ht(req.getPrix_ht());
        exist.setTva(req.getTva());
        exist.setMarge(req.getMarge());
        BigDecimal ttc;
        if (req.getPrix_ttc() == null || req.getPrix_ttc().equals(BigDecimal.ZERO)){
            ttc=req.getPrix_ht().multiply(BigDecimal.ONE.add(req.getTva().divide(BigDecimal.valueOf(100))));
        }else{
            ttc=req.getPrix_ttc();
        }
        exist.setPrix_ttc(ttc);
        exist.setCategorie(categorieService.getById(req.getCategorieId()));
        articleRepo.save(exist);
        return "article modifier avec succes";
    }

    @Transactional
    public String changeStatus(int id,Boolean status){
        articleRepo.updateStatus(id,status);
        if (status) {
            return "Article activé avec succes";
        }
        return "Article désactivé avec succes";
    }

    public void updateArticle_reception(int id, ReceptionArticle articleDetails) {
        Article article = articleRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Article n'existe pas: " + id));

        article.setPrix_ht(articleDetails.getPrix_ht() != null?articleDetails.getPrix_ht():BigDecimal.ZERO);
        article.setTva(articleDetails.getTva()!= null?articleDetails.getTva():BigDecimal.ZERO);
        article.setRemise(articleDetails.getRemise()!= null?articleDetails.getRemise():BigDecimal.ZERO);
        article.setMarge(articleDetails.getMarge());
        articleRepo.save(article);
    }

    public void update_stock(int id,int qte,Boolean add_sub) {
        Article article = articleRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Article n'existe pas: " + id));
        article.setQte(add_sub?article.getQte() + qte:article.getQte() - qte);
    }

}
