import { describe, expect, it } from 'vitest';
import { approvedProfilePosts, decideProfilePost, initialProfilePosts } from '../admin/profile-posts';

describe('teacher profile post moderation', () => {
  it('shows only approved posts on a teacher profile', () => {
    expect(approvedProfilePosts(initialProfilePosts, 'الشيخ كريم سامي')).toHaveLength(2);
    expect(approvedProfilePosts(initialProfilePosts, 'الشيخ محمود حسن')).toHaveLength(0);
  });

  it('publishes a post only after an admin approval decision', () => {
    const reviewed = decideProfilePost(initialProfilePosts, 'post-3', 'معتمد');
    expect(approvedProfilePosts(reviewed, 'الشيخ محمود حسن')).toHaveLength(1);
    expect(approvedProfilePosts(initialProfilePosts, 'الشيخ محمود حسن')).toHaveLength(0);
  });
});
