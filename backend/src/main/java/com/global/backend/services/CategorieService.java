package com.global.backend.services;

import com.global.backend.dto.categorie.CategorieDTO;
import com.global.backend.entitys.Categorie;
import com.global.backend.repositorys.ArticleRepo;
import com.global.backend.repositorys.CategorieRepo;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CategorieService {

    private final CategorieRepo CategorieRepo;
    private final ArticleRepo articleRepo;

    private CategorieDTO convert_to_Categorie_dto(Categorie Categorie) {
        CategorieDTO CategorieDTO = new CategorieDTO();
        CategorieDTO.setId(Categorie.getId());
        CategorieDTO.setLabel(Categorie.getLabel());
        if (!Categorie.getChildren().isEmpty()) {
            List<CategorieDTO> childrens_Categories = Categorie.getChildren().stream()
                    .map(this::convert_to_Categorie_dto)
                    .toList();
            CategorieDTO.setChildren(childrens_Categories);
        }
        return CategorieDTO;
    }

    private void collectIds(Categorie Categorie, List<Integer> ids) {
        ids.add(Categorie.getId());
        for (Categorie child : Categorie.getChildren()) {
            collectIds(child, ids);
        }
    }

    private void validateLabel(String label) {
        if (label == null || label.trim().isEmpty()) {
            throw new RuntimeException("Le libelle de la categorie est obligatoire");
        }
    }

    private boolean isDescendant(Categorie candidateParent, int CategorieId) {
        Categorie current = candidateParent;
        while (current != null) {
            if (current.getId() == CategorieId) {
                return true;
            }
            current = current.getParent();
        }
        return false;
    }

    private Categorie resolveParent(Categorie parentRef, int currentCategorieId) {
        if (parentRef == null || parentRef.getId() == 0) {
            return null;
        }

        if (currentCategorieId != 0 && parentRef.getId() == currentCategorieId) {
            throw new RuntimeException("Une categorie ne peut pas etre son propre parent");
        }

        Categorie parent = CategorieRepo.findById(parentRef.getId())
                .orElseThrow(() -> new RuntimeException("Categorie parent inexistante"));

        if (currentCategorieId != 0 && isDescendant(parent, currentCategorieId)) {
            throw new RuntimeException("Impossible de deplacer une categorie dans un de ses descendants");
        }

        return parent;
    }

    private void updateChildrenLevels(Categorie Categorie) {
        if (Categorie.getChildren() == null) {
            return;
        }
        for (Categorie child : Categorie.getChildren()) {
            updateChildrenLevels(child);
        }
    }

    private void applyParent(Categorie Categorie, Categorie parent) {
        Categorie.setParent(parent);
        if (Categorie.getChildren() == null) {
            Categorie.setChildren(new ArrayList<>());
        }
        updateChildrenLevels(Categorie);
    }


    public Categorie getById(int id) {
        return CategorieRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Categorie n'existe pas"));
    }

    @Transactional
    public List<CategorieDTO> getAllCategorie() {
        List<Categorie> roots = CategorieRepo.findByParentIsNull();
        return roots.stream()
                .map(this::convert_to_Categorie_dto)
                .toList();
    }

    public CategorieDTO getCategorieById(int id) {
        return convert_to_Categorie_dto(getById(id));
    }

    @Transactional
    public void add_Categorie(Categorie Categorie) {
        validateLabel(Categorie.getLabel());
        Categorie.setLabel(Categorie.getLabel().trim());
        if (Categorie.getChildren() == null) {
            Categorie.setChildren(new ArrayList<>());
        }
        Categorie parent = resolveParent(Categorie.getParent(), 0);
        applyParent(Categorie, parent);
        CategorieRepo.save(Categorie);
    }

    @Transactional
    public void update_Categorie(int id, Categorie upd_Categorie) {
        Categorie Categorie = getById(id);
        validateLabel(upd_Categorie.getLabel());
        Categorie.setLabel(upd_Categorie.getLabel().trim());
        Categorie parent = resolveParent(upd_Categorie.getParent(), id);
        applyParent(Categorie, parent);
        CategorieRepo.save(Categorie);
    }

    @Transactional
    public void delete_Categorie(int id) {
        Categorie Categorie = getById(id);

        if (!Categorie.getChildren().isEmpty()) {
            throw new RuntimeException("Impossible de supprimer une categorie qui contient des sous-categories");
        }

        if (articleRepo.existsByCategorieId(id)) {
            throw new RuntimeException("Impossible de supprimer une categorie deja utilisee par des articles");
        }

        CategorieRepo.delete(Categorie);
    }

    public List<Integer> getCategorieAndChildrenIds(int CategorieId) {
        Categorie root = CategorieRepo.findById(CategorieId)
                .orElseThrow(() -> new RuntimeException("Categorie not found"));

        List<Integer> ids = new ArrayList<>();
        collectIds(root, ids);
        return ids;
    }
}
