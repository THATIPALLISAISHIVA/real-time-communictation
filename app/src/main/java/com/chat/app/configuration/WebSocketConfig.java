package com.chat.app.configuration;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

//WebSocket is a communication protocol that creates a permanent two-way connection between the client (browser) and the server.
//STOMP defines a standard way to send and receive messages

@Configuration
// Tells Spring that this class contains configuration settings.

@EnableWebSocketMessageBroker
// Enables WebSocket support with STOMP messaging.
// Spring will handle real-time message sending between clients and server.

public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    // By implementing this interface, we can customize WebSocket settings.

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/chat")
                // Client connects to websocket using this url://localhost:8080/chat

                .setAllowedOrigins("http://localhost:5173")
                // Allows requests only from the React frontend running on port 5173.

                .withSockJS();
        // Enables SockJS fallback for browsers that do not support WebSocket.
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {

        registry.enableSimpleBroker("/topic");
        // Enables an in-memory message broker.
        // Server sends messages to destinations starting with /topic.
        // Example: /topic/messages

        registry.setApplicationDestinationPrefixes("/app");
        // Client sends messages to destinations starting with /app.
        // Example: /app/sendMessage
    }
}