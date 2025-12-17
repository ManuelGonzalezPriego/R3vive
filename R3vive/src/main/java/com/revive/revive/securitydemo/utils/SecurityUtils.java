package com.revive.revive.securitydemo.utils;
import com.revive.revive.user.User;
import com.revive.revive.user.UserService;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component("securityUtils")
public class SecurityUtils {
    private final UserService userService;

    public SecurityUtils(UserService userService) {
        this.userService = userService;
    }

    public boolean isOwnerOrAdmin(Authentication auth, Long idFromUrl) {
        // 1. Verificación básica de seguridad
        if (auth == null || !auth.isAuthenticated() || auth.getName().equals("anonymousUser")) {
            return false;
        }

        // 2. Verificar si es ADMIN usando las autoridades de Spring (más rápido)
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (isAdmin) return true;

        try {
            User userAuthenticated = this.userService.getUserByMe(auth.getName());
            return userAuthenticated.getId().equals(idFromUrl);
        } catch (Exception e) {
            return false;
        }
    }
}
