package com.global.backend.contollers;

import com.global.backend.dto.IdMessageResponse;
import com.global.backend.dto.ventes.VenteReq;
import com.global.backend.dto.ventes.VenteRes;
import com.global.backend.dto.ventes.VenteTable;
import com.global.backend.services.VenteService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/vente")
public class VenteController {
    private final VenteService venteService;

    @GetMapping
    public Page<VenteTable> findAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateDebut,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFin,
            @RequestParam(required = false, defaultValue = "0") Integer idClient,
            Pageable pageable
    ) {
        return venteService.findAll(search, dateDebut, dateFin, idClient, pageable);
    }

    @GetMapping("/{id}")
    public VenteRes findById(@PathVariable int id) {
        return venteService.findById(id);
    }

    @GetMapping("/{id}/edit")
    public VenteReq findByIdUpd(@PathVariable int id) {
        return venteService.findByIdUpd(id);
    }

    @PostMapping
    public IdMessageResponse add(@RequestBody VenteReq venteReq) {
        return venteService.save(venteReq);
    }

    @PutMapping("/{id}")
    public IdMessageResponse update(@PathVariable int id, @RequestBody VenteReq venteReq) {
        return venteService.update(id, venteReq);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable int id) {
        return venteService.delete(id);
    }
}
