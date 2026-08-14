package com.leavemanagement.service.impl;

import com.leavemanagement.dto.NotificationCountDto;
import com.leavemanagement.dto.NotificationResponseDto;
import com.leavemanagement.entity.Notification;
import com.leavemanagement.entity.NotificationType;
import com.leavemanagement.entity.User;
import com.leavemanagement.exception.ResourceNotFoundException;
import com.leavemanagement.repository.NotificationRepository;
import com.leavemanagement.repository.UserRepository;
import com.leavemanagement.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void createNotification(User user, String title, String message, NotificationType type) {
        if (user == null) return;
        try {
            notificationRepository.save(Notification.builder()
                    .user(user)
                    .title(title)
                    .message(message)
                    .type(type)
                    .isRead(false)
                    .build());
        } catch (Exception e) {
            System.err.println("Non-critical notification save error: " + e.getMessage());
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationResponseDto> getUserNotifications(String username) {
        User user = getUser(username);
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public NotificationCountDto getUnreadCount(String username) {
        User user = getUser(username);
        long count = notificationRepository.countByUserIdAndIsReadFalse(user.getId());
        return NotificationCountDto.builder().unreadCount(count).build();
    }

    @Override
    @Transactional
    public NotificationResponseDto markAsRead(String username, Long id) {
        User user = getUser(username);
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification", "id", id));

        if (!notification.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not authorized to access this notification.");
        }

        notification.setRead(true);
        Notification updated = notificationRepository.save(notification);
        return mapToDto(updated);
    }

    @Override
    @Transactional
    public void markAllAsRead(String username) {
        User user = getUser(username);
        List<Notification> unread = notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(user.getId());
        for (Notification n : unread) {
            n.setRead(true);
        }
        notificationRepository.saveAll(unread);
    }

    private User getUser(String username) {
        return userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
    }

    private NotificationResponseDto mapToDto(Notification n) {
        return NotificationResponseDto.builder()
                .id(n.getId())
                .title(n.getTitle())
                .message(n.getMessage())
                .type(n.getType())
                .isRead(n.isRead())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
