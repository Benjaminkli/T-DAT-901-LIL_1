package com.epitech.cryptoviz_backend.document;

import com.epitech.cryptoviz_backend.configuration.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.security.core.CredentialsContainer;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.Collections;
import java.util.List;

import static com.epitech.cryptoviz_backend.utils.StringUtils.ROLE_PREFIX;

@Document(collection = "users")
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserDocument implements UserDetails, CredentialsContainer {

    @Id
    private String id;

    private String pseudonym;

    private String email;

    private String password;

    private LocalDateTime confirmedAt;

    @Builder.Default
    private Role role = Role.USER;

    @Builder.Default
    private boolean active = false;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return Collections.singletonList(new SimpleGrantedAuthority(ROLE_PREFIX + role.name()));
    }

    @Override
    public boolean isEnabled() {
        return active;
    }

    @Override
    public boolean isAccountNonExpired() {
        return UserDetails.super.isAccountNonExpired();
    }

    @Override
    public boolean isAccountNonLocked() {
        return UserDetails.super.isAccountNonLocked();
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return UserDetails.super.isCredentialsNonExpired();
    }

    @Override
    public void eraseCredentials() {
        this.password = null;
    }
}


