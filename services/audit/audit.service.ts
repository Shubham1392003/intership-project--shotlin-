import { auditRepository } from "@/repositories/audit.repository";

export class AuditService {
  /**
   * Log an administrative action with optional state diffs.
   */
  async logAction(params: {
    adminId: string;
    adminName: string;
    action: string;
    oldValue?: any;
    newValue?: any;
    affectedReportId?: string;
    affectedDoctorId?: string;
    affectedPatientId?: string;
  }) {
    const oldValueStr = params.oldValue
      ? typeof params.oldValue === "string"
        ? params.oldValue
        : JSON.stringify(params.oldValue)
      : null;

    const newValueStr = params.newValue
      ? typeof params.newValue === "string"
        ? params.newValue
        : JSON.stringify(params.newValue)
      : null;

    return auditRepository.createLog({
      adminId: params.adminId,
      adminName: params.adminName,
      action: params.action,
      oldValue: oldValueStr,
      newValue: newValueStr,
      affectedReportId: params.affectedReportId || null,
      affectedDoctorId: params.affectedDoctorId || null,
      affectedPatientId: params.affectedPatientId || null,
    });
  }

  /**
   * Fetch recent actions.
   */
  async getRecentLogs(take = 20) {
    return auditRepository.findRecent(take);
  }
}

export const auditService = new AuditService();
