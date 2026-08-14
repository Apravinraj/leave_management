package com.leavemanagement.service;

import com.leavemanagement.dto.NotificationCountDto;
import com.leavemanagement.dto.NotificationResponseDto;
import com.leavemanagement.entity.NotificationType;
import com.leavemanagement.entity.User;

import java.util.List;

public interface NotificationService {
    void createNotification(User user, String title, String message, NotificationType type);
    List<NotificationResponseDto> getUserNotifications(String username);
    NotificationCountDto getUnreadCount(String username);
    NotificationResponseDto markAsRead(String username, Long id);
    void markAllAsRead(String username);
}
