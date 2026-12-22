import WirdEmpty from '../WirdEmpty'
import { decodeChatMessage } from '../lib/academy-model'
import { readLanguage } from '../i18n'

export default function AdminChatPreviewMessages({messages}:{messages:string[]}){
 const en=readLanguage()==='en';
 return <div className="chat-messages admin-preview-messages">{messages.length?messages.map((raw,index)=>{const item=decodeChatMessage(raw);return <div className={'bubble '+(item.role==='teacher'?'mine':'')} data-sender-role={item.role} key={index}><small className="bubble-sender">{item.sender}</small><span>{item.text}</span></div>}):<WirdEmpty title={en?'No messages yet':'لا توجد رسائل بعد'} desc={en?'Start the conversation with a new message.':'ابدأ المحادثة برسالة جديدة.'}/>}</div>
}
