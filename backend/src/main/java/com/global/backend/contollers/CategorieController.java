package com.global.backend.contollers;


import com.global.backend.dto.IdMessageResponse;
import com.global.backend.dto.categorie.CategorieDTO;
import com.global.backend.entitys.Categorie;
import com.global.backend.services.CategorieService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/categorie")
public class CategorieController {
    private final CategorieService categorieService;

    @GetMapping
    public ResponseEntity<List<CategorieDTO>> findAll() {
        return ResponseEntity.ok(categorieService.getAllCategorie());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CategorieDTO> getUserById(@PathVariable int id) {
        CategorieDTO categorie = categorieService.getCategorieById(id);
        return ResponseEntity.ok(categorie);
    }

    @PostMapping
    public ResponseEntity<IdMessageResponse> createCategorie(@RequestBody Categorie Categorie) {
        categorieService.add_Categorie(Categorie);
        return ResponseEntity.ok(IdMessageResponse.builder()
                .id(Categorie.getId())
                .message("Categorie creee avec succes")
                .build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<IdMessageResponse> updateCategorie(@PathVariable int id, @RequestBody Categorie Categorie) {
        categorieService.update_Categorie(id, Categorie);
        return ResponseEntity.ok(IdMessageResponse.builder()
                .id(id)
                .message("Categorie modifiee avec succes")
                .build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<IdMessageResponse> deleteCategorie(@PathVariable int id) {
        categorieService.delete_Categorie(id);
        return ResponseEntity.ok(IdMessageResponse.builder()
                .id(id)
                .message("Categorie supprimee avec succes")
                .build());
    }
}
