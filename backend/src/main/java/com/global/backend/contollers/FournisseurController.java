package com.global.backend.contollers;

import com.global.backend.dto.fournisseurs.FournisseurDto;
import com.global.backend.entitys.Fournisseur;
import com.global.backend.services.FournisseurService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/fournisseur")
public class FournisseurController {
    private final FournisseurService fournisseurService;

    @GetMapping
    public Page<Fournisseur> findAll(
            @RequestParam(required = false) String search,
            Pageable pageable
    ) {
        return fournisseurService.findAll(search, pageable);
    }

    @GetMapping("/{id}")
    public Fournisseur findById(@PathVariable int id) {
        return fournisseurService.findById(id);
    }

    @PostMapping
    public String add(@RequestBody FournisseurDto fournisseurDto) {
        return fournisseurService.save(fournisseurDto);
    }

    @PutMapping("/{id}")
    public String update(@PathVariable int id, @RequestBody Fournisseur fournisseur) {
        return fournisseurService.update(id, fournisseur);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable int id) {
        return fournisseurService.delete(id);
    }
}
