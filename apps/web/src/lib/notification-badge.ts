export type NotificationBadgeRecord={recipientId:string;readBy?:readonly string[]};
export type NotificationBadgeUser={id:string;email:string};

/** Count only unread notifications addressed to this account, after its notification source is ready. */
export function countUnreadNotifications(
 notifications:readonly NotificationBadgeRecord[],
 user:NotificationBadgeUser,
 syncReady:boolean
):number{
 if(!syncReady)return 0;
 const email=user.email.toLowerCase();
 return notifications.filter(item=>
  item.recipientId==='all'||item.recipientId===user.id||item.recipientId.toLowerCase()===email
 ).filter(item=>!(item.readBy||[]).includes(user.id)).length;
}
