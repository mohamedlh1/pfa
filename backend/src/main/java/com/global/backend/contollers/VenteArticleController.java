package com.global.backend.contollers;

import com.global.backend.dto.VenteArticleDto;
import com.global.backend.entitys.VenteArticle;
import com.global.backend.services.VenteArticleService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/vente-article")
public class VenteArticleController {
    private final VenteArticleService venteArticleService;

    @GetMapping
    public List<VenteArticle> findAll() {
        return venteArticleService.findAll();
    }

    @GetMapping("/{id}")
    public VenteArticle findById(@PathVariable int id) {
        return venteArticleService.findById(id);
    }

    @PostMapping
    public String add(@RequestBody VenteArticleDto venteArticleDto) {
        return venteArticleService.save(venteArticleDto);
    }

    @PutMapping
    public String update(@RequestBody VenteArticle venteArticle) {
        return venteArticleService.update(venteArticle);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable int id) {
        return venteArticleService.delete(id);
    }
}
