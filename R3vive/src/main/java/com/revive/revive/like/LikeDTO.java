package com.revive.revive.like;

import lombok.*;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class LikeDTO {

    private Long userId;
    private Long postId;
    private boolean liked;
}
