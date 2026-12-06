// Listing 6-18 — A domain service: stateless business logic that doesn't
// naturally belong to a single aggregate or value object.
//
// TS note: C#'s `TimeSpan` has no built-in equivalent in Node 22, so
// durations are plain milliseconds (aliased for readability) and
// `startTime.Add(x)` becomes `new Date(startTime.getTime() + x)`.

import type { UserId } from './shared/tickets.js';

export class ResponseTimeFrameCalculationService {
  constructor(private readonly departmentRepository: DepartmentRepository) {}
  // ...

  async calculateAgentResponseDeadline(
    agentId: UserId,
    priority: Priority,
    escalated: boolean,
    startTime: Date,
  ): Promise<ResponseTimeframe> {
    const policy = await this.departmentRepository.getDepartmentPolicy(agentId);
    let maxProcTime = policy.getMaxResponseTimeFor(priority);

    if (escalated) {
      maxProcTime = maxProcTime * policy.escalationFactor;
    }

    const shifts = await this.departmentRepository.getUpcomingShifts(agentId,
      startTime, new Date(startTime.getTime() + policy.maxAgentResponseTime));

    return this.calculateTargetTime(maxProcTime, shifts);
  }

  // ...

  private calculateTargetTime(maxProcTime: Milliseconds, shifts: Shift[]): ResponseTimeframe {
    // Walk the agent's shifts, consuming working time until maxProcTime is used up.
    let remaining = maxProcTime;
    for (const shift of shifts) {
      const length = shift.end.getTime() - shift.start.getTime();
      if (remaining <= length) {
        return { deadline: new Date(shift.start.getTime() + remaining) };
      }
      remaining -= length;
    }
    throw new Error('Not enough scheduled shifts to meet the response time');
  }
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

type Milliseconds = number;
type Priority = 'low' | 'medium' | 'high' | 'urgent';

interface Shift {
  start: Date;
  end: Date;
}

interface ResponseTimeframe {
  deadline: Date;
}

interface DepartmentPolicy {
  getMaxResponseTimeFor(priority: Priority): Milliseconds;
  escalationFactor: number;
  maxAgentResponseTime: Milliseconds;
}

interface DepartmentRepository {
  getDepartmentPolicy(agentId: UserId): Promise<DepartmentPolicy>;
  getUpcomingShifts(agentId: UserId, from: Date, to: Date): Promise<Shift[]>;
}
