package com.global.backend.services;

import com.global.backend.dto.VenteArticleDto;
import com.global.backend.entitys.VenteArticle;
import com.global.backend.repositorys.VenteArticleRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VenteArticleService {
    private final VenteArticleRepo venteArticleRepo;

    public String save(VenteArticleDto venteArticleDto) {
        VenteArticle venteArticle = new VenteArticle();
        venteArticle.setVente(venteArticleDto.getVente());
        venteArticle.setArticle(venteArticleDto.getArticle());
        venteArticle.setPrix_ht(venteArticleDto.getPrix_ht());
        venteArticle.setQte(venteArticleDto.getQte());
        venteArticle.setTva(venteArticleDto.getTva());
        venteArticle.setRemise(venteArticleDto.getRemise());
        venteArticle.setMarge(venteArticleDto.getMarge());
        venteArticle.setTotal_ttc(venteArticleDto.getTotal_ttc());
        venteArticleRepo.save(venteArticle);
        return "vente article ajouter avec succes";
    }

    public List<VenteArticle> findAll() {
        return venteArticleRepo.findAll();
    }

    public VenteArticle findById(int id) {
        return venteArticleRepo.findById(id).orElse(null);
    }

    public String update(VenteArticle venteArticle) {
        venteArticleRepo.save(venteArticle);
        return "vente article modifier avec succes";
    }

    public String delete(int id) {
        venteArticleRepo.deleteById(id);
        return "vente article supprimer avec succes";
    }
}
