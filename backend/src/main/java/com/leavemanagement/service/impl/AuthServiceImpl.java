package com.leavemanagement.service.impl;

import com.leavemanagement.dto.CreateUserRequest;
import com.leavemanagement.dto.JwtAuthResponse;
import com.leavemanagement.dto.LoginRequest;
import com.leavemanagement.dto.UserProfileDto;
import com.leavemanagement.entity.Department;
import com.leavemanagement.entity.Employee;
import com.leavemanagement.entity.EmployeeStatus;
import com.leavemanagement.entity.User;
import com.leavemanagement.exception.ResourceNotFoundException;
import com.leavemanagement.repository.DepartmentRepository;
import com.leavemanagement.repository.EmployeeRepository;
import com.leavemanagement.repository.UserRepository;
import com.leavemanagement.security.JwtTokenProvider;
import com.leavemanagement.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    @Override
    public JwtAuthResponse login(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getUsernameOrEmail(),
                        loginRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = tokenProvider.generateToken(authentication);

        User user = userRepository.findByUsername(authentication.getName())
                .or(() -> userRepository.findByEmail(authentication.getName()))
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", authentication.getName()));

        Optional<Employee> employeeOpt = employeeRepository.findByUserId(user.getId());

        Long employeeId = employeeOpt.map(Employee::getId).orElse(null);
        String fullName = employeeOpt.map(e -> e.getFirstName() + " " + e.getLastName()).orElse(user.getUsername());

        return JwtAuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .userId(user.getId())
                .employeeId(employeeId)
                .name(fullName)
                .email(user.getEmail())
                .role(user.getRole())
                .expiresInMilliseconds(tokenProvider.getJwtExpirationDate())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public UserProfileDto getCurrentUserProfile(String username) {
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        Optional<Employee> employeeOpt = employeeRepository.findByUserId(user.getId());

        UserProfileDto.UserProfileDtoBuilder builder = UserProfileDto.builder()
                .userId(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole())
                .enabled(user.isEnabled());

        if (employeeOpt.isPresent()) {
            Employee emp = employeeOpt.get();
            builder.employeeId(emp.getId())
                    .employeeCode(emp.getEmployeeCode())
                    .firstName(emp.getFirstName())
                    .lastName(emp.getLastName())
                    .fullName(emp.getFirstName() + " " + emp.getLastName())
                    .designation(emp.getDesignation());
            if (emp.getDepartment() != null) {
                builder.departmentName(emp.getDepartment().getName());
            }
        } else {
            builder.fullName(user.getUsername());
        }

        return builder.build();
    }

    @Override
    @Transactional
    public UserProfileDto createUser(CreateUserRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username '" + request.getUsername() + "' is already taken.");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email '" + request.getEmail() + "' is already registered.");
        }
        if (request.getEmployeeCode() != null && employeeRepository.existsByEmployeeCode(request.getEmployeeCode())) {
            throw new IllegalArgumentException("Employee code '" + request.getEmployeeCode() + "' is already taken.");
        }

        User user = userRepository.save(User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .enabled(true)
                .build());

        Employee employee = null;
        if (request.getEmployeeCode() != null) {
            Department department = null;
            if (request.getDepartmentId() != null) {
                department = departmentRepository.findById(request.getDepartmentId())
                        .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));
            }

            Employee manager = null;
            if (request.getManagerId() != null) {
                manager = employeeRepository.findById(request.getManagerId())
                        .orElse(null);
            }

            employee = employeeRepository.save(Employee.builder()
                    .employeeCode(request.getEmployeeCode())
                    .firstName(request.getFirstName() != null ? request.getFirstName() : request.getUsername())
                    .lastName(request.getLastName() != null ? request.getLastName() : "")
                    .email(request.getEmail())
                    .phone(request.getPhone())
                    .dateOfBirth(request.getDateOfBirth())
                    .joiningDate(request.getJoiningDate() != null ? request.getJoiningDate() : LocalDate.now())
                    .department(department)
                    .designation(request.getDesignation())
                    .manager(manager)
                    .user(user)
                    .status(EmployeeStatus.ACTIVE)
                    .build());
        }

        return getCurrentUserProfile(user.getUsername());
    }
}
