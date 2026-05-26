package com.global.backend.contollers;

import com.global.backend.dto.receptions.ReceptionArticleDTO;
import com.global.backend.entitys.ReceptionArticle;
import com.global.backend.services.ReceptionArticleService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/reception-article")
public class ReceptionArticleController {
    private final ReceptionArticleService receptionArticleService;

    @GetMapping
    public List<ReceptionArticle> findAll() {
        return receptionArticleService.findAll();
    }

    @GetMapping("/{id}")
    public ReceptionArticle findById(@PathVariable int id) {
        return receptionArticleService.findById(id);
    }

    @PostMapping
    public String add(@RequestBody ReceptionArticleDTO receptionArticleDto) {
        return receptionArticleService.save(receptionArticleDto);
    }

    @PutMapping
    public String update(@RequestBody ReceptionArticle receptionArticle) {
        return receptionArticleService.update(receptionArticle);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable int id) {
        return receptionArticleService.delete(id);
    }
}
