package com.global.backend.contollers;


import com.global.backend.dto.users.UserReq;
import com.global.backend.dto.users.UserRes;
import com.global.backend.entitys.User;
import com.global.backend.services.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/user")
public class UserController {
    private final UserService userService;

    @GetMapping
    public List<UserRes> findAll(){
        return userService.findAll();
    }

    @GetMapping("/{id}")
    public UserRes findById(@PathVariable int id){
        return userService.findUserById(id);
    }

    @PostMapping
    public String addUser(@RequestBody UserReq user){
        return userService.save(user);
    }

    @PutMapping("/{id}")
    public String update(@PathVariable int id,@RequestBody UserReq user){
        return userService.updateUser(id,user);
    }

    @PutMapping("/activate/{id}")
    public String activate(@PathVariable int id){
        return userService.changeStatus(id,true);
    }

    @PutMapping("/desactivate/{id}")
    public String desactivate(@PathVariable int id){
        return userService.changeStatus(id,false);
    }

}
