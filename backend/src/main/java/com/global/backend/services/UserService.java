package com.global.backend.services;


import com.global.backend.dto.users.UserReq;
import com.global.backend.dto.users.UserRes;
import com.global.backend.entitys.User;
import com.global.backend.repositorys.UserRepo;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;


    private User findById(int id){
        return userRepo.findById(id)
                .orElseThrow(()-> new EntityNotFoundException("utilisateur non trouve"));
    }

    private UserRes entityToRes (User u){
        return UserRes.builder()
                .id(u.getId())
                .username(u.getUsername())
                .nom_prenom(u.getNom_prenom())
                .phone(u.getPhone())
                .role(u.getRole() != null ? u.getRole().name() : null)
                .status(Boolean.TRUE.equals(u.getStatus()))
                .build();
    }

    public UserRes toRes(User u){
        return entityToRes(u);
    }

    public String save(UserReq user){
        User savedUser=new User();
        savedUser.setUsername(user.getUsername());
        savedUser.setPassword(passwordEncoder.encode(user.getPassword()));
        savedUser.setNom_prenom(user.getNom_prenom());
        savedUser.setPhone(user.getPhone());
        if (user.getRole() != null) {
            savedUser.setRole(user.getRole());
        }
        userRepo.save(savedUser);
        return "utilisateur ajouter avec succes";
    }

    public List<UserRes> findAll(){
        return userRepo.findAll()
                .stream().map(this::entityToRes).toList();
    }

    public UserRes findUserById(int id){
        return entityToRes(findById(id));
    }

    @Transactional
    public String updateUser(int id,UserReq user){
        User existUser=findById(id);
        existUser.setUsername(user.getUsername());
        if (user.getPassword() != null && !user.getPassword().isEmpty()) {
            existUser.setPassword(passwordEncoder.encode(user.getPassword()));
        }
        existUser.setNom_prenom(user.getNom_prenom());
        existUser.setPhone(user.getPhone());
        if (user.getRole() != null) {
            existUser.setRole(user.getRole());
        }
        userRepo.save(existUser);
        return "utilisateur modifier avec succes";
    }

    @Transactional
    public String changeStatus(int id,Boolean status){
        userRepo.updateStatus(id,status);
        if (status) {
            return "utilisateur active avec succes";
        }
        return "utilisateur desactive avec succes";
    }

    public User findByUsername(String username){
        return userRepo.findByUsernameAndStatusIsTrue(username)
                .orElseThrow(()-> new EntityNotFoundException("utilisateur non trouve"));
    }
}
