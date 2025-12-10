package com.revive.revive.user;

import com.revive.revive.role.Role;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class UserDTO {
    private String username;
    private String email;
    private String password;
    private String avatar;
    private Long roleId;
}
