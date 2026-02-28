import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Message {
    id: bigint;
    content: string;
    sender: Sender;
    timestamp: Time;
}
export type Time = bigint;
export enum Sender {
    ai = "ai",
    user = "user"
}
export interface backendInterface {
    addUserMessage(content: string): Promise<{
        userMessage: Message;
        aiMessage: Message;
    }>;
    clearConversation(): Promise<void>;
    getMessages(limit: bigint): Promise<Array<Message>>;
}
