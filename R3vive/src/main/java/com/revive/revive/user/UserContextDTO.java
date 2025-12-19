package com.revive.revive.user;

import com.revive.revive.role.Role;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class UserContextDTO {
    private Long id;
    private String username;
    private String email;
    private String avatar;
    private String password;
    private Role role;
}
