package com.revive.revive.user;

import com.revive.revive.role.Role;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {
    private String userName;
    private String email;
    private String avatar;
    private Long roleId;
}
