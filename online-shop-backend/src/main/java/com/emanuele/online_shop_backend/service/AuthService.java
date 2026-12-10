package com.emanuele.online_shop_backend.service;

import com.emanuele.online_shop_backend.dto.LoginRequest;
import com.emanuele.online_shop_backend.dto.RegisterRequest;
import com.emanuele.online_shop_backend.dto.UserResponse;
import com.emanuele.online_shop_backend.entity.User;
import com.emanuele.online_shop_backend.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public UserResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Utente non trovato con questa email"));

        if (!user.getPassword().equals(request.getPassword())) {
            throw new RuntimeException("Password errata");
        }

        return new UserResponse(user.getId(), user.getName(), user.getEmail());
    }

    public UserResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email già registrata");
        }

        User newUser = new User(request.getName(), request.getEmail(), request.getPassword());
        User saved = userRepository.save(newUser);

        return new UserResponse(saved.getId(), saved.getName(), saved.getEmail());
    }
}
