package com.global.backend.contollers;

import com.global.backend.dto.IdMessageResponse;
import com.global.backend.dto.receptions.ReceptionReq;
import com.global.backend.dto.receptions.ReceptionRes;
import com.global.backend.dto.receptions.ReceptionTable;
import com.global.backend.services.ReceptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/reception")
public class ReceptionController {
    private final ReceptionService receptionService;

    @GetMapping
    public Page<ReceptionTable> findAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateDebut,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFin,
            @RequestParam(required = false, defaultValue = "0") Integer idFournisseur,
            Pageable pageable
    ) {
        return receptionService.findAll(search, dateDebut, dateFin, idFournisseur, pageable);
    }

    @GetMapping("/{id}")
    public ReceptionRes findById(@PathVariable int id) {
        return receptionService.findById(id);
    }

    @GetMapping("/{id}/edit")
    public ReceptionReq findByIdUpd(@PathVariable int id) {
        return receptionService.findByIdUpd(id);
    }

    @PostMapping
    public IdMessageResponse add(@RequestBody ReceptionReq receptionReq) {
        return receptionService.save(receptionReq);
    }

    @PutMapping("/{id}")
    public IdMessageResponse update(@PathVariable int id, @RequestBody ReceptionReq receptionReq) {
        return receptionService.update(id, receptionReq);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable int id) {
        return receptionService.delete(id);
    }
}
