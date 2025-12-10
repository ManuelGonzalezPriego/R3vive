package com.revive.revive.user;
import jakarta.transaction.Transactional;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;
import org.springframework.security.core.userdetails.User.UserBuilder;
@Service
public class DatabaseUserDetailsService implements UserDetailsService {
    private final UserRepository userRepository;

    public DatabaseUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new UsernameNotFoundException("Usuario no e ncontrado: " + email));

            UserBuilder builder = org.springframework.security.core.userdetails.User.withUsername(user.getUsername());

            builder.password(user.getPassword());

            builder.roles(user.getRole().getRole());

            return builder.build();
    }

}
