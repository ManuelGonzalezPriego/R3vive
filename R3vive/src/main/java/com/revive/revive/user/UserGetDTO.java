package com.revive.revive.user;

import com.revive.revive.role.Role;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class UserGetDTO {
    private Long id;
    private String username;
    private String email;
    private String password;
    private String avatar;
    private Role role;
    private Long[] garments;
    private Long[] outfits;
}
