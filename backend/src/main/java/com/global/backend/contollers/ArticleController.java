package com.global.backend.contollers;

import com.global.backend.dto.articles.ArticleReq;
import com.global.backend.dto.articles.ArticleTable;
import com.global.backend.services.ArticleService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/article")
public class ArticleController {
    private final ArticleService articleService;

    @GetMapping
    public Page<ArticleTable> findAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String available,
            @RequestParam(required = false,defaultValue = "0") Integer categorieId,
            Pageable pageable

    ) {
        return articleService.findAll(search,available,categorieId,pageable);
    }

    @GetMapping("/{id}")
    public ArticleReq findById(@PathVariable int id) {
        return articleService.getArticleById(id);
    }

    @PostMapping
    public String add(@RequestBody ArticleReq article) {
        return articleService.save(article);
    }

    @PutMapping("/{id}")
    public String update(@PathVariable Integer id,@RequestBody ArticleReq article) {
        return articleService.update(id,article);
    }

    @PutMapping("activate/{id}")
    public String activate(@PathVariable int id){
        return articleService.changeStatus(id,true);
    }

    @PutMapping("desactivate/{id}")
    public String desactivate(@PathVariable int id){
        return articleService.changeStatus(id,false);
    }
}
