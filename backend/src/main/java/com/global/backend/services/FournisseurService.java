package com.global.backend.services;

import com.global.backend.dto.fournisseurs.FournisseurDto;
import com.global.backend.entitys.Fournisseur;
import com.global.backend.repositorys.FournisseurRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class FournisseurService {
    private final FournisseurRepo fournisseurRepo;

    public String save(FournisseurDto fournisseurDto) {
        Fournisseur fournisseur = new Fournisseur();
        fournisseur.setNom_res(fournisseurDto.getNom_res());
        fournisseur.setPhone_res(fournisseurDto.getPhone_res());
        fournisseur.setNom_so(fournisseurDto.getNom_so());
        fournisseur.setPhone_so(fournisseurDto.getPhone_so());
        fournisseur.setEmail(fournisseurDto.getEmail());
        fournisseur.setAdresse(fournisseurDto.getAdresse());
        fournisseur.setVille(fournisseurDto.getVille());
        fournisseurRepo.save(fournisseur);
        return "fournisseur ajouter avec succes";
    }

    public Page<Fournisseur> findAll(String search, Pageable pageable) {
        return fournisseurRepo.findAllBySearch(search, pageable);
    }

    public Fournisseur findById(int id) {
        return fournisseurRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Fournisseur n'existe pas"));
    }

    public String update(int id, Fournisseur fournisseur) {
        Fournisseur exist = findById(id);
        exist.setNom_res(fournisseur.getNom_res());
        exist.setPhone_res(fournisseur.getPhone_res());
        exist.setNom_so(fournisseur.getNom_so());
        exist.setPhone_so(fournisseur.getPhone_so());
        exist.setEmail(fournisseur.getEmail());
        exist.setAdresse(fournisseur.getAdresse());
        exist.setVille(fournisseur.getVille());
        fournisseurRepo.save(exist);
        return "fournisseur modifier avec succes";
    }

    public String delete(int id) {
        Fournisseur exist = findById(id);
        fournisseurRepo.delete(exist);
        return "fournisseur supprimer avec succes";
    }
}
