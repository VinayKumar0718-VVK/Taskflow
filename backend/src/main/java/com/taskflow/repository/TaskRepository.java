package com.taskflow.repository;

import com.taskflow.entity.Task;
import com.taskflow.entity.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByAssignedTo_Id(Long userId);

    List<Task> findByCreatedBy_Id(Long userId);

    List<Task> findByStatus(TaskStatus status);

    List<Task> findByAssignedTo_IdAndStatus(Long userId, TaskStatus status);
}
