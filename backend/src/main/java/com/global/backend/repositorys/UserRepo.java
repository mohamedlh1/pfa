package com.global.backend.repositorys;

import com.global.backend.entitys.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepo extends JpaRepository<User,Integer> {
    Optional<User> findByUsernameAndStatusIsTrue(String username);

    long countByStatusTrue();

    @Modifying
    @Query("UPDATE User u SET u.status= :status WHERE u.id = :id")
    void updateStatus(int id,boolean status);

}
