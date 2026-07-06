import type { FormEvent } from "react";
import { defaultFaqs } from "../constants";
import type { ChatState, Item } from "../types";

type Props = {
  faqs: Item[];
  chat: ChatState;
  onSendChat: (e: FormEvent<HTMLFormElement>) => Promise<void>;
};

export default function ChatPage({ faqs, chat, onSendChat }: Props) {
  return <section className="content"><h2>? Savol yuborish</h2><label>Savolingiz ({faqs.length || defaultFaqs.length} ta ko'p so'ralgan savol mavjud)</label><div className="chat">{chat.messages.map((m, i) => <p key={i} className={m.from}><b>{m.from}:</b> {m.text}</p>)}</div><form onSubmit={onSendChat}><textarea name="text" placeholder="Savolingizni yozing..." /><button>Savolni yuborish</button></form></section>;
}
