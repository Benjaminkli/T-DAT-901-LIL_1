package com.epitech.cryptoviz_backend.configuration.auth.service;

import com.epitech.cryptoviz_backend.configuration.exception.business.PasswordMismatchException;
import com.epitech.cryptoviz_backend.configuration.exception.business.UserAccountDisabledException;
import com.epitech.cryptoviz_backend.configuration.exception.business.UserAlreadyExistsException;
import com.epitech.cryptoviz_backend.document.UserDocument;
import com.epitech.cryptoviz_backend.document.dto.LoginRequest;
import com.epitech.cryptoviz_backend.document.dto.SignupRequest;
import com.epitech.cryptoviz_backend.mapper.UserMapper;
import com.epitech.cryptoviz_backend.repository.UserRepository;
import com.epitech.cryptoviz_backend.utils.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    @Transactional
    public void signup(SignupRequest request) {

        validatePasswordMatch(request);
        validateUserDoesNotExist(request);

        UserDocument user = userMapper.toDocument(request);
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        userRepository.save(user);
    }

    public ResponseCookie login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

        UserDocument user = (UserDocument) authentication.getPrincipal();

        if (!user.isEnabled()) {
            throw new UserAccountDisabledException(user.getEmail());
        }

        return jwtUtils.generateAuthCookie(user);
    }

    public ResponseCookie logout() {
        return jwtUtils.generateLogoutCookie();
    }

    private void validatePasswordMatch(SignupRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new PasswordMismatchException("Passwords do not match");
        }
    }

    private void validateUserDoesNotExist(SignupRequest request) {
        if (userRepository.existsByPseudonym(request.getPseudonym())) {
            throw new UserAlreadyExistsException("Username already exists: " + request.getPseudonym());
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new UserAlreadyExistsException("Email already exists: " + request.getEmail());
        }
    }
}

