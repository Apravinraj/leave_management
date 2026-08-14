package com.leavemanagement.service;

import com.leavemanagement.dto.CreateLeaveRequestDto;
import com.leavemanagement.dto.LeaveRequestResponseDto;
import com.leavemanagement.entity.*;
import com.leavemanagement.repository.*;
import com.leavemanagement.service.impl.LeaveServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.time.LocalDate;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class LeaveServiceTest {

    @Mock
    private LeaveTypeRepository leaveTypeRepository;
    @Mock
    private LeaveBalanceRepository leaveBalanceRepository;
    @Mock
    private LeaveRequestRepository leaveRequestRepository;
    @Mock
    private EmployeeRepository employeeRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private LeaveApprovalRepository leaveApprovalRepository;
    @Mock
    private NotificationRepository notificationRepository;
    @Mock
    private AuditLogRepository auditLogRepository;

    @InjectMocks
    private LeaveServiceImpl leaveService;

    private User employeeUser;
    private Employee employee;
    private LeaveType annualLeaveType;

    @BeforeEach
    void setUp() {
        employeeUser = User.builder()
                .id(10L)
                .username("john.doe")
                .email("john@company.com")
                .role(Role.EMPLOYEE)
                .enabled(true)
                .build();

        employee = Employee.builder()
                .id(1L)
                .employeeCode("EMP001")
                .firstName("John")
                .lastName("Doe")
                .email("john@company.com")
                .user(employeeUser)
                .status(EmployeeStatus.ACTIVE)
                .build();

        annualLeaveType = LeaveType.builder()
                .id(1L)
                .name("Annual Leave")
                .annualAllocation(14.0)
                .status(LeaveTypeStatus.ACTIVE)
                .build();
    }

    @Test
    @DisplayName("Should throw IllegalArgumentException when start date is in the past")
    void testApplyLeave_PastStartDate_ThrowsException() {
        CreateLeaveRequestDto dto = CreateLeaveRequestDto.builder()
                .leaveTypeId(1L)
                .startDate(LocalDate.now().minusDays(1))
                .endDate(LocalDate.now().plusDays(2))
                .reason("Vacation")
                .build();

        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class,
                () -> leaveService.applyLeave("john.doe", dto)
        );
        assertEquals("Start date cannot be in the past.", ex.getMessage());
    }

    @Test
    @DisplayName("Should throw IllegalArgumentException when end date is before start date")
    void testApplyLeave_EndDateBeforeStartDate_ThrowsException() {
        CreateLeaveRequestDto dto = CreateLeaveRequestDto.builder()
                .leaveTypeId(1L)
                .startDate(LocalDate.now().plusDays(5))
                .endDate(LocalDate.now().plusDays(2))
                .reason("Vacation")
                .build();

        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class,
                () -> leaveService.applyLeave("john.doe", dto)
        );
        assertEquals("End date cannot be before start date.", ex.getMessage());
    }

    @Test
    @DisplayName("Should throw IllegalArgumentException when overlapping pending/approved leave exists")
    void testApplyLeave_OverlappingLeave_ThrowsException() {
        CreateLeaveRequestDto dto = CreateLeaveRequestDto.builder()
                .leaveTypeId(1L)
                .startDate(LocalDate.now().plusDays(1))
                .endDate(LocalDate.now().plusDays(3))
                .reason("Vacation")
                .build();

        when(userRepository.findByUsername("john.doe")).thenReturn(Optional.of(employeeUser));
        when(employeeRepository.findByUserId(10L)).thenReturn(Optional.of(employee));
        when(leaveRequestRepository.findOverlappingRequests(eq(1L), any(), any()))
                .thenReturn(Collections.singletonList(new LeaveRequest()));

        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class,
                () -> leaveService.applyLeave("john.doe", dto)
        );
        assertTrue(ex.getMessage().contains("You already have a pending or approved leave request"));
    }

    @Test
    @DisplayName("Should throw AccessDeniedException when non-owner employee cancels leave request")
    void testCancelLeave_NonOwner_ThrowsAccessDenied() {
        User anotherUser = User.builder().id(99L).username("jane.doe").build();
        LeaveRequest request = LeaveRequest.builder()
                .id(50L)
                .employee(employee)
                .status(LeaveRequestStatus.PENDING)
                .build();

        when(userRepository.findByUsername("jane.doe")).thenReturn(Optional.of(anotherUser));
        when(leaveRequestRepository.findById(50L)).thenReturn(Optional.of(request));

        assertThrows(
                AccessDeniedException.class,
                () -> leaveService.cancelLeaveRequest("jane.doe", 50L)
        );
    }
}
