package com.global.backend.services;

import com.global.backend.entitys.Client;
import com.global.backend.repositorys.ClientRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ClientService {
    private final ClientRepo clientRepo;

    public String save(Client client) {
        clientRepo.save(client);
        return "client ajouter avec succes";
    }

    public Page<Client> findAll(String search, Pageable pageable) {
        return clientRepo.findAllBySearch(search, pageable);
    }

    public Client findById(int id) {
        return clientRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Client n'existe pas"));
    }

    public String update(int id, Client client) {
        Client exist=findById(id);
        exist.setNom_prenom(client.getNom_prenom());
        exist.setPhone(client.getPhone());
        exist.setAdresse(client.getAdresse());
        exist.setEmail(client.getEmail());
        clientRepo.save(exist);
        return "client modifier avec succes";
    }

    public String delete(int id) {
        Client exist=findById(id);
        if (!exist.getVente().isEmpty()){
            throw new RuntimeException("Client posséde des ventes");
        }
        clientRepo.delete(exist);
        return "client supprimer avec succes";
    }
}
