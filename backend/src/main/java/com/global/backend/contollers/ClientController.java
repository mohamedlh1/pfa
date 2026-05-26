package com.global.backend.contollers;


import com.global.backend.entitys.Client;
import com.global.backend.services.ClientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/client")
public class ClientController {
    private final ClientService clientService;

    @GetMapping
    public Page<Client> findAll(
            @RequestParam(required = false) String search,
            Pageable pageable
    ) {
        return clientService.findAll(search, pageable);
    }

    @GetMapping("/{id}")
    public Client findById(@PathVariable int id) {
        return clientService.findById(id);
    }

    @PostMapping
    public String add(@Valid @RequestBody Client client) {
        return clientService.save(client);
    }

    @PutMapping("/{id}")
    public String update(@PathVariable int id,@Valid @RequestBody Client client) {
        return clientService.update(id,client);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable int id) {
        return clientService.delete(id);
    }
}
