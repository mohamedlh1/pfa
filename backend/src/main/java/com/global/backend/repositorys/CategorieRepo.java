package com.global.backend.repositorys;

import com.global.backend.entitys.Categorie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CategorieRepo extends JpaRepository<Categorie, Integer> {
    List<Categorie> findByParentIsNull();
}
