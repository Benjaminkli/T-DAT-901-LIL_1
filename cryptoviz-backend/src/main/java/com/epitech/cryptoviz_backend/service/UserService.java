package com.epitech.cryptoviz_backend.service;

import com.epitech.cryptoviz_backend.configuration.enums.Role;
import com.epitech.cryptoviz_backend.configuration.exception.business.UnauthorizedException;
import com.epitech.cryptoviz_backend.configuration.exception.business.UserAlreadyExistsException;
import com.epitech.cryptoviz_backend.configuration.exception.business.UserNotFoundException;
import com.epitech.cryptoviz_backend.document.UserDocument;
import com.epitech.cryptoviz_backend.document.bo.UserBo;
import com.epitech.cryptoviz_backend.document.dto.UpdateUserRequest;
import com.epitech.cryptoviz_backend.mapper.UserMapper;
import com.epitech.cryptoviz_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.context.annotation.Bean;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


import static org.springframework.data.domain.Sort.Direction.DESC;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    @Bean
    public UserDetailsService userDetailsService() { return this::getUserByEmail; }

    @Cacheable(value = "userByEmail", key = "#email", cacheManager = "redisMediumExpirationCacheManager")
    private UserDocument getUserByEmail(String email) {
        return userRepository.findByEmail(email).orElseThrow(() -> new UserNotFoundException("User not found with email: " + email));
    }

    public UserBo getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserDocument userDocument = getUserByEmail(email);
        return userMapper.toBo(userDocument);
    }

    public Page<UserBo> paginate(Pageable pageable) {
        Pageable effectivePageable = pageable.getSort().isUnsorted()
                ? PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), Sort.by(DESC, "createdAt"))
                : pageable;

        Page<UserDocument> documents = userRepository.findAll(effectivePageable);
        return documents.map(userMapper::toBo);

    }

    public UserDocument findByIdOrThrow(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found with userId: " + userId));
    }

    public void deleteById(String userId) {
        if (!userRepository.existsById(userId)) {
            throw new UserNotFoundException("User not found with userId: " + userId);
        }

        userRepository.deleteById(userId);
    }

    @Transactional
    @CacheEvict(value = "userByEmail", key = "#result.email")
    public UserDocument update(String userId, UpdateUserRequest updateUserRequest) {
        validateUserModificationPermission(userId);

        UserDocument document = this.findByIdOrThrow(userId);

        validatePseudonymUniqueness(document, updateUserRequest);
        validateEmailUniqueness(document, updateUserRequest);
        validateRoleModification(document, updateUserRequest);

        document.setEmail(updateUserRequest.getEmail());
        document.setPseudonym(updateUserRequest.getPseudonym());
        document.setActive(updateUserRequest.isActive());
        document.setRole(updateUserRequest.getRole());

        return userRepository.save(document);
    }

    private void validateEmailUniqueness(UserDocument currentUser, UpdateUserRequest request) {
        if (!request.getEmail().equals(currentUser.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new UserAlreadyExistsException("Email already in use: " + request.getEmail());
            }
        }
    }

    private void validatePseudonymUniqueness(UserDocument currentUser, UpdateUserRequest request ) {
        if (!request.getPseudonym().equals(currentUser.getPseudonym())) {
            if (userRepository.existsByPseudonym(request.getPseudonym())) {
                throw new UserAlreadyExistsException("Pseudonym already in use: " + request.getPseudonym());
            }
        }
    }

    private void validateRoleModification(UserDocument currentUser, UpdateUserRequest request) {
        if (!currentUser.getRole().equals(request.getRole())) {
            UserDocument authenticatedUser = getAuthenticatedUser();

            if (authenticatedUser.getRole() != Role.ADMIN) {
                throw new UnauthorizedException("Only administrators can modify user roles.");
            }
        }
    }

    private void validateUserModificationPermission(String userId) {
        UserDocument authenticatedUser = getAuthenticatedUser();

        boolean isAdmin = Role.ADMIN.equals(authenticatedUser.getRole());
        boolean isCurrentUser = authenticatedUser.getId().equals(userId);

        if (!isAdmin && !isCurrentUser) {
            throw new UnauthorizedException("You can only modify your own account or be an administrator.");
        }
    }

    private UserDocument getAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentUserEmail = authentication.getName();
        return this.getUserByEmail(currentUserEmail);
    }
}

