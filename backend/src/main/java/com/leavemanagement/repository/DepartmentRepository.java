package com.leavemanagement.repository;

import com.leavemanagement.entity.Department;
import com.leavemanagement.entity.DepartmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {
    Optional<Department> findByName(String name);
    List<Department> findByStatus(DepartmentStatus status);
    Boolean existsByName(String name);
}
