package com.leavemanagement.repository;

import com.leavemanagement.entity.LeaveType;
import com.leavemanagement.entity.LeaveTypeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LeaveTypeRepository extends JpaRepository<LeaveType, Long> {
    Optional<LeaveType> findByName(String name);
    List<LeaveType> findByStatus(LeaveTypeStatus status);
    Boolean existsByName(String name);
}
