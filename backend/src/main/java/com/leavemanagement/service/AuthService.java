package com.leavemanagement.service;

import com.leavemanagement.dto.CreateUserRequest;
import com.leavemanagement.dto.JwtAuthResponse;
import com.leavemanagement.dto.LoginRequest;
import com.leavemanagement.dto.UserProfileDto;

public interface AuthService {
    JwtAuthResponse login(LoginRequest loginRequest);
    UserProfileDto getCurrentUserProfile(String username);
    UserProfileDto createUser(CreateUserRequest createUserRequest);
}
