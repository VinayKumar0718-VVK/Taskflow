package com.taskflow.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskSummaryResponse {
    private long totalTasks;
    private long todoCount;
    private long inProgressCount;
    private long doneCount;
}
