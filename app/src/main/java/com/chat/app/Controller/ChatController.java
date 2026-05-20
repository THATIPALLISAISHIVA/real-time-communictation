package com.chat.app.Controller;

import com.chat.app.Model.ChatMessage;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

@Controller
public class ChatController {

    @MessageMapping("/sendMessage")
// Listens for messages sent by the client to:
// /app/sendMessage
//
// Why /app?
// Because in WebSocketConfig we wrote:
// registry.setApplicationDestinationPrefixes("/app");
//
// So when client sends to /app/sendMessage,
// Spring automatically calls this method.

    @SendTo("/topic/messages")
// Whatever this method returns will be sent to:
// /topic/messages
//
// All clients subscribed to /topic/messages
// will receive the returned message.

    public ChatMessage sendMessage(ChatMessage message) {
        // The incoming message from the client is automatically
        // converted into a ChatMessage object.

        // Here we simply return the same message
        // without making any changes.

        return message;
    }


}
